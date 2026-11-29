import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RsvpForm } from "./RsvpForm";

afterEach(() => vi.unstubAllGlobals());

async function fillBasics(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Your name"), "Ravi Kumar");
  await user.type(screen.getByLabelText("Email"), "ravi@example.com");
}

describe("RsvpForm", () => {
  it("shows field errors without calling the server when empty", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<RsvpForm />);
    await user.click(screen.getByRole("button", { name: "Send my RSVP" }));
    expect(screen.getByText("Please enter your name")).toBeInTheDocument();
    expect(screen.getByText("Please answer for at least one event")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the RSVP and shows the success state", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, isUpdate: false }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<RsvpForm />);
    await fillBasics(user);
    const yes = screen.getAllByLabelText("Joyfully yes");
    await user.click(yes[0]);
    await user.click(screen.getByRole("button", { name: "One more adult for the Pelli Muhurtham" }));
    await user.click(screen.getByRole("button", { name: "Send my RSVP" }));

    expect(await screen.findByText("Thank you, Ravi!")).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.events.muhurtham).toEqual({ status: "yes", adults: 2, kids: 0 });
    expect(body.events.reception.status).toBeNull();
    // food is asked for the reception only, so nothing is sent for the muhurtham alone
    expect(body.food).toEqual({ veg: 0, nonveg: 0 });
    expect(screen.getByText(/Pelli Muhurtham:/).parentElement).toHaveTextContent("Joyfully yes · 2 adults");
  });

  it("asks for food preference only once they're coming to the reception", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, isUpdate: false }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<RsvpForm />);
    await fillBasics(user);
    expect(screen.queryByText("Food preference")).not.toBeInTheDocument();
    await user.click(screen.getAllByLabelText("Joyfully yes")[0]);
    expect(screen.queryByText("Food preference")).not.toBeInTheDocument();
    await user.click(screen.getAllByLabelText("Maybe")[1]);
    expect(screen.getByText("Food preference")).toBeInTheDocument();
    // an adult and a kid at the reception: defaults to both vegetarian, then one switches
    await user.click(screen.getByRole("button", { name: "One more kid for the Reception" }));
    await user.click(screen.getByRole("button", { name: "One fewer vegetarian" }));
    await user.click(screen.getByRole("button", { name: "One more non-vegetarian" }));
    await user.click(screen.getByRole("button", { name: "Send my RSVP" }));
    await screen.findByText("Thank you, Ravi!");
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.events.reception).toEqual({ status: "maybe", adults: 1, kids: 1 });
    expect(body.food).toEqual({ veg: 1, nonveg: 1 });
  });

  it("shows a designed error when the network fails, keeping the answers", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const user = userEvent.setup();
    render(<RsvpForm />);
    await fillBasics(user);
    await user.click(screen.getAllByLabelText("Can’t make it")[1]);
    await user.click(screen.getByRole("button", { name: "Send my RSVP" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("couldn’t reach the server");
    expect(screen.getByLabelText("Your name")).toHaveValue("Ravi Kumar");
  });
});
