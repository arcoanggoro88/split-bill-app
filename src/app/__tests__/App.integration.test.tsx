import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { App } from "../App";

describe("Splitz Multi-Bill Full Flow, Multi-Payment & Persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = vi.fn();
  });

  it("starts on Home, creates multiple bills (Equal + Custom), triggers alerts, supports multi-recipient payment, persists reload, and wipes on Done", () => {
    const { unmount } = render(<App />);

    // Starts on Home screen (not directly inside wizard steps)
    expect(
      screen.getByRole("button", { name: /Buat Tagihan/i }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Nama Anggota")).not.toBeInTheDocument();

    // Switch to EN
    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    const createBillHomeBtn = screen.getByRole("button", {
      name: /Create Bill/i,
    });
    fireEvent.click(createBillHomeBtn);

    // Step 1: Members (Andi, Budi, Citra)
    expect(screen.getByText("Select Members")).toBeInTheDocument();
    const memberInput = screen.getByLabelText("Add Circle Member");
    const addMemberBtn = screen.getByRole("button", { name: /^Add$/i });

    for (const name of ["Andi", "Budi", "Citra"]) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addMemberBtn);
    }

    expect(
      screen.getByText("Ready to split across 3 people"),
    ).toBeInTheDocument();
    expect(screen.queryByText("3/2+")).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Bills List/i }),
    );

    // Step 2A: Bills List — Scan Receipt is disabled, Manual Entry is clickable
    expect(screen.getByText("Bills List")).toBeInTheDocument();
    const scanBtn = screen.getByRole("button", { name: /Scan Receipt/i });
    expect(scanBtn).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /Manual Entry/i }));

    // Step 2B: Create Bill 1 (Equal Split TC-01: Toll & Fuel Split, Rp 100.000)
    expect(screen.getByText("Fill Bill 1")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Bill Name"), {
      target: { value: "Toll & Fuel Split" },
    });
    fireEvent.change(screen.getByLabelText("Reference Total Amount"), {
      target: { value: "100000" },
    });

    // Quick Split allows deselecting a member (2 of 3 = Rp 50.000) then re-selecting all (3 of 3 = Rp 33.333,33)
    const citraChip = screen.getByRole("button", { name: /Citra$/i });
    expect(citraChip).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(citraChip);
    expect(citraChip).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByText("Rp 50.000").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(citraChip);
    expect(citraChip).toHaveAttribute("aria-pressed", "true");

    const equalPreviewToggle = screen.getByRole("button", {
      name: /Live Per-Member Preview/i,
    });
    expect(equalPreviewToggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(equalPreviewToggle);
    expect(screen.getAllByText("Rp 33.333,33").length).toBeGreaterThanOrEqual(
      3,
    );

    fireEvent.click(screen.getByRole("button", { name: /Confirm Bill/i }));

    // Redirects back to Bills List and emits alert that Bill 1 was created
    expect(screen.getByText("Bills List")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      'Bill 1 "Toll & Fuel Split" was created',
    );
    expect(screen.getByText("Toll & Fuel Split")).toBeInTheDocument();

    // Add Bill 2 via "+ Create Bill" -> Dialog -> Scan disabled -> Manual Entry
    fireEvent.click(screen.getByRole("button", { name: /^Create Bill$/i }));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("button", { name: /Scan Receipt/i }),
    ).toBeDisabled();
    fireEvent.click(
      within(dialog).getByRole("button", { name: /Manual Entry/i }),
    );

    // Step 2B: Create Bill 2 (Custom Split TC-02: Friday Pizza Night, Rp 198.000)
    expect(screen.getByText("Fill Bill 2")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Bill Name"), {
      target: { value: "Friday Pizza Night" },
    });
    fireEvent.change(screen.getByLabelText("Reference Total Amount"), {
      target: { value: "198000" },
    });

    fireEvent.click(screen.getByRole("tab", { name: "Custom Split" }));
    expect(screen.getByText("Item 1")).toBeInTheDocument();

    // Slide 1: Ordered Items
    fireEvent.change(screen.getAllByLabelText("Dish or item name")[0], {
      target: { value: "Meat Lovers Pizza" },
    });
    fireEvent.change(screen.getAllByLabelText("Item Price")[0], {
      target: { value: "120000" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: "All" })[0]);

    fireEvent.click(screen.getByRole("button", { name: /Add Ordered Item/i }));
    fireEvent.change(screen.getAllByLabelText("Dish or item name")[1], {
      target: { value: "Iced Latte" },
    });
    fireEvent.change(screen.getAllByLabelText("Item Price")[1], {
      target: { value: "35000" },
    });
    fireEvent.change(screen.getAllByLabelText("Item Discount")[1], {
      target: { value: "5000" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: /Andi/i })[1]);

    fireEvent.click(screen.getByRole("button", { name: /Add Ordered Item/i }));
    fireEvent.change(screen.getAllByLabelText("Dish or item name")[2], {
      target: { value: "Matcha Latte" },
    });
    fireEvent.change(screen.getAllByLabelText("Item Price")[2], {
      target: { value: "30000" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: /Budi/i })[2]);

    // Advance from Slide 1 -> Slide 2 (Additional Components & Live Preview)
    fireEvent.click(
      screen.getByRole("button", { name: /Next: Extras & Preview/i }),
    );

    fireEvent.click(
      screen.getByRole("switch", { name: "Additional Components" }),
    );
    fireEvent.click(screen.getByRole("switch", { name: "Tax" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Tax" }), {
      target: { value: "18000" },
    });
    fireEvent.click(screen.getByRole("switch", { name: "Service Fee" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Service Fee" }), {
      target: { value: "9000" },
    });
    fireEvent.click(screen.getByRole("switch", { name: "Global Discount" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Global Discount" }), {
      target: { value: "18000" },
    });
    fireEvent.click(screen.getByRole("switch", { name: "Delivery Fee" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Delivery Fee" }), {
      target: { value: "9000" },
    });

    expect(screen.getByText("Matches receipt total")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Confirm Bill/i }));

    // Back on Bills List with both bills & combined Rp 298.000
    expect(screen.getByText("Bills List")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      'Bill 2 "Friday Pizza Night" was created',
    );
    expect(screen.getByText("Toll & Fuel Split")).toBeInTheDocument();
    expect(screen.getByText("Friday Pizza Night")).toBeInTheDocument();
    expect(screen.getAllByText("Rp 298.000").length).toBeGreaterThanOrEqual(1);

    // Proceed to Step 3: Multi-Recipient Payment Information
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Payment/i }),
    );
    expect(screen.getByText("Payment Information")).toBeInTheDocument();

    // Destination 1 is strictly required
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm & View Summary/i }),
    );
    expect(screen.getAllByRole("alert")[0]).toHaveTextContent(
      "Please complete at least 1 payment destination.",
    );

    // Fill Destination 1 (Required): BCA
    const dest1 = screen.getByRole("region", { name: "Destination 1" });
    fireEvent.click(within(dest1).getByRole("button", { name: "BCA" }));
    fireEvent.change(within(dest1).getByLabelText("Account Number"), {
      target: { value: "1234567890" },
    });
    fireEvent.change(within(dest1).getByLabelText("Account Holder"), {
      target: { value: "Budi" },
    });
    fireEvent.change(within(dest1).getByLabelText("Note / For Bill"), {
      target: { value: "Bill 1" },
    });

    // Add Optional Destination 2: GoPay for different recipient
    fireEvent.click(
      screen.getByRole("button", { name: /Add Payment Destination/i }),
    );
    const dest2 = screen.getByRole("region", { name: "Destination 2" });
    fireEvent.click(within(dest2).getByRole("button", { name: "GoPay" }));
    fireEvent.change(within(dest2).getByLabelText("Phone / Account 2"), {
      target: { value: "08123456789" },
    });
    fireEvent.change(within(dest2).getByLabelText("Account Holder 2"), {
      target: { value: "Citra" },
    });
    fireEvent.change(within(dest2).getByLabelText("Note / For Bill 2"), {
      target: { value: "Bill 2" },
    });

    // Confirm -> Summary Screen
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm & View Summary/i }),
    );

    expect(
      screen.getByRole("heading", { name: "Member Breakdown" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Rp 298.000").length).toBeGreaterThanOrEqual(2);
    // Combined per-member totals: Andi & Budi = Rp 110.333,33, Citra = Rp 77.333,33
    expect(screen.getAllByText("Rp 110.333,33").length).toBeGreaterThanOrEqual(
      4,
    );
    expect(screen.getAllByText("Rp 77.333,33").length).toBeGreaterThanOrEqual(
      2,
    );
    // Both recipients visible on Summary & PNG export card
    expect(screen.getAllByText(/1234567890/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/08123456789/).length).toBeGreaterThanOrEqual(2);

    // Switch ID/EN live on Summary
    fireEvent.click(screen.getByRole("button", { name: "ID" }));
    expect(
      screen.getByRole("heading", { name: "Rincian Per Anggota" }),
    ).toBeInTheDocument();

    // Reload persistence check
    expect(window.localStorage.getItem("splitz_active_bill_v1")).not.toBeNull();
    unmount();
    cleanup();

    render(<App />);
    expect(
      screen.getByRole("heading", { name: "Rincian Per Anggota" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/1234567890/).length).toBeGreaterThanOrEqual(2);

    // Done / Create New Bill -> instant localStorage wipe -> returns to Home screen
    fireEvent.click(
      screen.getByRole("button", { name: /Selesai \/ Buat Tagihan Baru/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Hapus & Buat Baru/i }));

    expect(window.localStorage.getItem("splitz_active_bill_v1")).toBeNull();
    expect(
      screen.getByRole("button", { name: /Buat Tagihan/i }),
    ).toBeInTheDocument();
  });

  it("allows leaving optional extra payment destinations blank and omits them cleanly on Summary", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    fireEvent.click(screen.getByRole("button", { name: /Create Bill/i }));

    const memberInput = screen.getByLabelText("Add Circle Member");
    const addBtn = screen.getByRole("button", { name: /^Add$/i });
    for (const name of ["Andi", "Budi"]) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Bills List/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Manual Entry/i }));

    fireEvent.change(screen.getByLabelText("Bill Name"), {
      target: { value: "Coffee Run" },
    });
    fireEvent.change(screen.getByLabelText("Reference Total Amount"), {
      target: { value: "90000" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Confirm Bill/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Payment/i }),
    );

    // Fill primary OVO destination, click Add Payment Destination, leave card 2 empty
    const dest1 = screen.getByRole("region", { name: "Destination 1" });
    fireEvent.click(within(dest1).getByRole("button", { name: "OVO" }));
    fireEvent.change(within(dest1).getByLabelText("Phone / Account"), {
      target: { value: "08129998887" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Add Payment Destination/i }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Confirm & View Summary/i }),
    );

    expect(
      screen.getByRole("heading", { name: "Member Breakdown" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/08129998887/).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/Bank Transfer/i)).not.toBeInTheDocument();
  });
});
