import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  configure,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

configure({ asyncUtilTimeout: 5000 });
import * as extractReceiptModule from "../../features/scan-receipt/actions/extractReceipt";
import { App } from "../App";

describe("Splitz Multi-Bill Full Flow, Multi-Payment & Persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("starts on Home, creates multiple bills (Equal + Custom), triggers alerts, supports multi-recipient payment, persists reload, and wipes on Done", async () => {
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
    const memberInput = await screen.findByLabelText("Add Circle Member");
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

    // Step 2A: Bills List — Both Scan Receipt and Manual Entry are enabled
    expect(screen.getByText("Bills List")).toBeInTheDocument();
    const scanBtn = await screen.findByRole("button", {
      name: /Scan Receipt/i,
    });
    expect(scanBtn).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: /Manual Entry/i }));

    // Step 2B: Create Bill 1 (Equal Split TC-01: Toll & Fuel Split, Rp 100.000)
    expect(screen.getByText("Bill 1")).toBeInTheDocument();
    fireEvent.change(await screen.findByLabelText("Bill Name"), {
      target: { value: "Toll & Fuel Split" },
    });
    fireEvent.change(screen.getByLabelText("Reference Total Amount"), {
      target: { value: "100000" },
    });
    expect(screen.getByText("Order List")).toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "Quick Split" }),
    ).not.toBeInTheDocument();

    // Advance from Stage 1 (Details & Order List) -> Stage 2 (Split Method)
    const nextSplitBtn = screen.getByRole("button", {
      name: /Choose Split Method/i,
    });
    expect(nextSplitBtn).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /Add Ordered Item/i }));
    fireEvent.change(screen.getByLabelText("Dish or item name"), {
      target: { value: "Toll & Fuel" },
    });
    expect(nextSplitBtn).toBeDisabled();

    // Price exceeding receipt total shows inline alert and disables Next button
    fireEvent.change(screen.getByLabelText("Item Price"), {
      target: { value: "150000" },
    });
    expect(nextSplitBtn).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Order total Rp 150.000 exceeds the receipt total Rp 100.000",
    );

    fireEvent.change(screen.getByLabelText("Item Price"), {
      target: { value: "100000" },
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(nextSplitBtn).toBeEnabled();
    fireEvent.click(nextSplitBtn);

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

    // Add Bill 2 via "+ Create Bill" -> Dialog -> Scan enabled -> Manual Entry
    fireEvent.click(screen.getByRole("button", { name: /^Create Bill$/i }));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("button", { name: /Scan Receipt/i }),
    ).toBeEnabled();
    fireEvent.click(
      within(dialog).getByRole("button", { name: /Manual Entry/i }),
    );

    // Step 2B: Create Bill 2 (Custom Split TC-02: Friday Pizza Night, Rp 198.000)
    expect(screen.getByText("Bill 2")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Bill Name"), {
      target: { value: "Friday Pizza Night" },
    });
    fireEvent.change(screen.getByLabelText("Reference Total Amount"), {
      target: { value: "198000" },
    });

    // Stage 1: Enter first 2 items inline inside Order List before choosing split method
    fireEvent.click(screen.getByRole("button", { name: /Add Ordered Item/i }));
    fireEvent.change(screen.getAllByLabelText("Dish or item name")[0], {
      target: { value: "Meat Lovers Pizza" },
    });
    fireEvent.change(screen.getAllByLabelText("Item Price")[0], {
      target: { value: "120000" },
    });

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

    // Advance Stage 1 (Details & Order List) -> Stage 2 (Split Method)
    fireEvent.click(
      screen.getByRole("button", { name: /Choose Split Method/i }),
    );

    fireEvent.click(screen.getByRole("tab", { name: "Custom Split" }));
    expect(
      screen.getByRole("region", { name: "Assign Menu by Person" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Custom split steps" }),
    ).not.toBeInTheDocument();

    // Open floating Order List dialog to add the 3rd item
    const floatingMenuBtn = screen.getByRole("button", {
      name: "Open order list (2 items)",
    });
    fireEvent.click(floatingMenuBtn);
    const menuDialog = screen.getByRole("dialog", { name: "Order List" });
    expect(within(menuDialog).getByText("Item 1")).toBeInTheDocument();

    fireEvent.click(
      within(menuDialog).getByRole("button", { name: /Add Ordered Item/i }),
    );
    fireEvent.change(
      within(menuDialog).getAllByLabelText("Dish or item name")[2],
      { target: { value: "Matcha Latte" } },
    );
    fireEvent.change(within(menuDialog).getAllByLabelText("Item Price")[2], {
      target: { value: "30000" },
    });

    fireEvent.click(within(menuDialog).getByRole("button", { name: "Done" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Order List" }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: "Open order list (3 items)" }),
    ).toBeInTheDocument();

    // Andi is expanded by default; pick Pizza, search "Iced", pick Iced Latte, clear search
    const andiHeader = screen.getByRole("button", { name: /Andi/i });
    expect(andiHeader).toHaveAttribute("aria-expanded", "true");
    const andiPanel = document.getElementById(
      andiHeader.getAttribute("aria-controls") ?? "",
    ) as HTMLElement;

    fireEvent.click(
      within(andiPanel).getByRole("checkbox", { name: /Meat Lovers Pizza/i }),
    );
    const andiSearch = within(andiPanel).getByLabelText("Search menu for Andi");
    fireEvent.change(andiSearch, { target: { value: "Iced" } });
    expect(
      within(andiPanel).queryByRole("checkbox", { name: /Matcha Latte/i }),
    ).not.toBeInTheDocument();
    fireEvent.click(
      within(andiPanel).getByRole("checkbox", { name: /Iced Latte/i }),
    );
    fireEvent.click(
      within(andiPanel).getByRole("button", {
        name: "Clear menu search for Andi",
      }),
    );
    expect(
      within(andiPanel).getByRole("checkbox", { name: /Matcha Latte/i }),
    ).toBeInTheDocument();

    // Expand Budi and select Pizza + Matcha Latte
    const budiHeader = screen.getByRole("button", { name: /Budi/i });
    fireEvent.click(budiHeader);
    expect(budiHeader).toHaveAttribute("aria-expanded", "true");
    const budiPanel = document.getElementById(
      budiHeader.getAttribute("aria-controls") ?? "",
    ) as HTMLElement;
    fireEvent.click(
      within(budiPanel).getByRole("checkbox", { name: /Meat Lovers Pizza/i }),
    );
    fireEvent.click(
      within(budiPanel).getByRole("checkbox", { name: /Matcha Latte/i }),
    );

    // Expand Citra and select Pizza
    const citraHeader = screen.getByRole("button", { name: /Citra/i });
    fireEvent.click(citraHeader);
    expect(citraHeader).toHaveAttribute("aria-expanded", "true");
    const citraPanel = document.getElementById(
      citraHeader.getAttribute("aria-controls") ?? "",
    ) as HTMLElement;
    fireEvent.click(
      within(citraPanel).getByRole("checkbox", { name: /Meat Lovers Pizza/i }),
    );

    // Advance from Slide 1 (Assign) -> Slide 2 (Additional Components & Live Preview)
    fireEvent.click(
      screen.getByRole("button", { name: /Extras & Preview/i }),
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
      await screen.findByRole("button", { name: /Confirm & View Summary/i }),
    );
    expect(screen.getAllByRole("alert")[0]).toHaveTextContent(
      "Please complete at least 1 payment destination.",
    );

    // Fill Destination 1 (Required): BCA (starts with both bills selected)
    const dest1 = screen.getByRole("region", { name: "Destination 1" });
    fireEvent.click(within(dest1).getByRole("button", { name: "BCA" }));
    fireEvent.change(within(dest1).getByLabelText("Account Number"), {
      target: { value: "1234567890" },
    });
    fireEvent.change(within(dest1).getByLabelText("Account Holder"), {
      target: { value: "Budi" },
    });
    const dest1Bill1Btn = within(dest1).getByRole("button", {
      name: /Bill 1: Toll & Fuel Split/i,
    });
    const dest1Bill2Btn = within(dest1).getByRole("button", {
      name: /Bill 2: Friday Pizza Night/i,
    });
    expect(dest1Bill2Btn).toHaveAttribute("aria-pressed", "true");

    // Deselect both bills on Destination 1 -> required validation blocks submit
    fireEvent.click(dest1Bill1Btn);
    fireEvent.click(dest1Bill2Btn);
    expect(dest1Bill1Btn).toHaveAttribute("aria-pressed", "false");
    expect(dest1Bill2Btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm & View Summary/i }),
    );
    expect(screen.getAllByRole("alert")[0]).toHaveTextContent(
      "Select at least 1 bill for this payment destination.",
    );

    // Re-select Bill 1 only (Bill 2 unassigned) -> validation requires every bill covered
    fireEvent.click(dest1Bill1Btn);
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm & View Summary/i }),
    );
    expect(
      screen.getAllByText(
        "Every bill must be assigned to at least 1 payment destination.",
      ).length,
    ).toBeGreaterThanOrEqual(1);

    // Add Optional Destination 2 (capped at 3 members: 1/3 -> now 2/3 still visible)
    const addDestBtn = screen.getByRole("button", {
      name: /Add Payment Destination \(1\/3\)/i,
    });
    fireEvent.click(addDestBtn);
    expect(
      screen.getByRole("button", {
        name: /Add Payment Destination \(2\/3\)/i,
      }),
    ).toBeInTheDocument();

    const dest2 = screen.getByRole("region", { name: "Destination 2" });
    fireEvent.click(within(dest2).getByRole("button", { name: "GoPay" }));
    fireEvent.change(within(dest2).getByLabelText("Phone / Account 2"), {
      target: { value: "08123456789" },
    });
    fireEvent.change(within(dest2).getByLabelText("Account Holder 2"), {
      target: { value: "Citra" },
    });
    fireEvent.click(
      within(dest2).getByRole("button", {
        name: /Bill 2: Friday Pizza Night/i,
      }),
    );

    // Confirm -> Summary Screen
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm & View Summary/i }),
    );

    expect(
      await screen.findByRole("heading", { name: "Member Breakdown" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Rp 298.000").length).toBeGreaterThanOrEqual(2);
    // Combined per-member totals: Andi & Budi = Rp 110.333,33, Citra = Rp 77.333,33
    expect(screen.getAllByText("Rp 110.333,33").length).toBeGreaterThanOrEqual(
      4,
    );
    expect(screen.getAllByText("Rp 77.333,33").length).toBeGreaterThanOrEqual(
      2,
    );
    // Both recipients visible on Summary & export card
    expect(screen.getAllByText(/1234567890/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/08123456789/).length).toBeGreaterThanOrEqual(2);

    // ShareActionBar has Share | Download | PDF and zero "Copy Text" / "PNG" buttons
    expect(
      screen.getByRole("button", { name: /^Share$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Download$/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^PDF$/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Copy Text/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/PNG/i)).not.toBeInTheDocument();

    // Switch ID/EN live on Summary
    fireEvent.click(screen.getByRole("button", { name: "ID" }));
    expect(
      screen.getByRole("heading", { name: "Rincian Per Anggota" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/PNG/i)).not.toBeInTheDocument();

    // Reload persistence check
    expect(window.localStorage.getItem("splitz_active_bill_v1")).not.toBeNull();
    unmount();
    cleanup();

    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "Rincian Per Anggota" }),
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

  it("caps payment destinations to member count and deduplicates identical destinations across same-named bills", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    fireEvent.click(screen.getByRole("button", { name: /Create Bill/i }));

    const memberInput = await screen.findByLabelText("Add Circle Member");
    const addBtn = screen.getByRole("button", { name: /^Add$/i });
    for (const name of ["Andi", "Budi"]) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Bills List/i }),
    );
    fireEvent.click(
      await screen.findByRole("button", { name: /Manual Entry/i }),
    );

    // Add Bill 1 ("Ramen SSB")
    fireEvent.change(await screen.findByLabelText("Bill Name"), {
      target: { value: "Ramen SSB" },
    });
    fireEvent.change(screen.getByLabelText("Reference Total Amount"), {
      target: { value: "50000" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Add Ordered Item/i }));
    fireEvent.change(screen.getByLabelText("Dish or item name"), {
      target: { value: "Ramen" },
    });
    fireEvent.change(screen.getByLabelText("Item Price"), {
      target: { value: "50000" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Choose Split Method/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Confirm Bill/i }));

    // Add Bill 2 with the exact same name ("Ramen SSB")
    fireEvent.click(screen.getByRole("button", { name: /^Create Bill$/i }));
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: /Manual Entry/i,
      }),
    );
    fireEvent.change(screen.getByLabelText("Bill Name"), {
      target: { value: "Ramen SSB" },
    });
    fireEvent.change(screen.getByLabelText("Reference Total Amount"), {
      target: { value: "75000" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Add Ordered Item/i }));
    fireEvent.change(screen.getByLabelText("Dish or item name"), {
      target: { value: "Ramen" },
    });
    fireEvent.change(screen.getByLabelText("Item Price"), {
      target: { value: "75000" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Choose Split Method/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Confirm Bill/i }));

    // With 2 members, Add Payment Destination allows up to 2 destinations (hides after 2/2)
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Payment/i }),
    );

    const dest1 = await screen.findByRole("region", { name: "Destination 1" });
    fireEvent.click(within(dest1).getByRole("button", { name: "Mandiri" }));
    fireEvent.change(within(dest1).getByLabelText("Account Number"), {
      target: { value: "123123" },
    });
    fireEvent.change(within(dest1).getByLabelText("Account Holder"), {
      target: { value: "aba" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /Add Payment Destination \(1\/2\)/i }),
    );
    expect(
      screen.queryByRole("button", { name: /Add Payment Destination/i }),
    ).not.toBeInTheDocument();
    const dest2 = screen.getByRole("region", { name: "Destination 2" });
    fireEvent.click(within(dest2).getByRole("button", { name: "Mandiri" }));
    fireEvent.change(within(dest2).getByLabelText("Account Number 2"), {
      target: { value: "123123" },
    });
    fireEvent.change(within(dest2).getByLabelText("Account Holder 2"), {
      target: { value: "aba" },
    });
    fireEvent.click(
      within(dest2).getByRole("button", { name: /Bill 2: Ramen SSB/i }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Confirm & View Summary/i }),
    );

    // Identical payment account is deduplicated: 1 visible + 1 static export card = 2 matches total
    expect(await screen.findAllByText(/123123/)).toHaveLength(2);
    expect(
      screen.getAllByText(/Bill 1: Ramen SSB, Bill 2: Ramen SSB/),
    ).toHaveLength(2);
  });

  it("navigates to the dedicated Scan Receipt capture page when Scan Receipt is clicked and returns on Back", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    fireEvent.click(screen.getByRole("button", { name: /Create Bill/i }));

    const memberInput = await screen.findByLabelText("Add Circle Member");
    const addBtn = screen.getByRole("button", { name: /^Add$/i });
    for (const name of ["Andi", "Budi"]) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Bills List/i }),
    );

    // Click Scan Receipt -> lands on dedicated Scan Receipt capture screen
    fireEvent.click(
      await screen.findByRole("button", { name: /Scan Receipt/i }),
    );
    expect(
      screen.getByRole("heading", { name: "Scan Receipt" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Camera unavailable" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /Upload from Gallery/i }).length,
    ).toBeGreaterThanOrEqual(1);

    // Back button returns cleanly to Bills List
    fireEvent.click(screen.getByRole("button", { name: /^Back$/i }));
    expect(
      screen.getByRole("heading", { name: "Bills List" }),
    ).toBeInTheDocument();
  });

  it("disables Scan Receipt with fallback description when API rate limit is reached and keeps Manual Entry available", async () => {
    vi.spyOn(extractReceiptModule, "extractReceiptData").mockResolvedValueOnce({
      ok: false,
      errorCode: "RATE_LIMIT_EXCEEDED",
      retryAfterMs: 120_000,
      message: "API quota limit reached.",
    });

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    fireEvent.click(screen.getByRole("button", { name: /Create Bill/i }));

    const memberInput = await screen.findByLabelText("Add Circle Member");
    const addBtn = screen.getByRole("button", { name: /^Add$/i });
    for (const name of ["Andi", "Budi"]) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Bills List/i }),
    );

    // Go to Scan Receipt and upload an image to trigger RATE_LIMIT_EXCEEDED
    fireEvent.click(
      await screen.findByRole("button", { name: /Scan Receipt/i }),
    );
    const fileInput = (await screen.findByTestId(
      "receipt-file-input",
    )) as HTMLInputElement;
    const validFile = new File(["fake-image"], "struk.png", {
      type: "image/png",
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    await screen.findByAltText("Receipt Photo Preview");

    fireEvent.click(
      screen.getByRole("button", { name: /Use Photo & Fill the Bill/i }),
    );

    // Redirects back to Bills List with Scan Receipt disabled + fallback description
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Bills List" }),
      ).toBeInTheDocument();
    });

    const scanBtn = screen.getByRole("button", { name: /Scan Receipt/i });
    expect(scanBtn).toBeDisabled();
    expect(scanBtn).toHaveTextContent("Limit Reached");
    expect(scanBtn).toHaveTextContent(
      "Receipt scan API limit has been reached. Please use Manual Entry for now or try again later.",
    );

    // Manual Entry remains enabled as fallback
    const manualBtn = screen.getByRole("button", { name: /^Manual Entry\b/i });
    expect(manualBtn).toBeEnabled();
    fireEvent.click(manualBtn);
    expect(screen.getByText("Bill 1")).toBeInTheDocument();
  });

  it("supports inline Back navigation across wizard and summary screens and uses Custom label in Indonesian mode", async () => {
    render(<App initialLanguage="id" />);

    // Home -> Members -> inline Back to Home
    fireEvent.click(screen.getByRole("button", { name: /Buat Tagihan/i }));
    expect(
      await screen.findByRole("heading", { name: "Pilih Anggota" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Beranda$/i }));
    expect(
      screen.getByRole("button", { name: /Buat Tagihan/i }),
    ).toBeInTheDocument();

    // Home -> Members -> Bills -> inline Back to Members
    fireEvent.click(screen.getByRole("button", { name: /Buat Tagihan/i }));
    const memberInput = await screen.findByLabelText("Tambah Anggota");
    const addBtn = screen.getByRole("button", { name: /^Tambah$/i });
    for (const name of ["Andi", "Budi"]) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(
      screen.getByRole("button", { name: /Lanjut ke Daftar Tagihan/i }),
    );
    expect(
      await screen.findByRole("heading", { name: "Daftar Tagihan" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Anggota$/i }));
    expect(
      screen.getByRole("heading", { name: "Pilih Anggota" }),
    ).toBeInTheDocument();

    // Members -> Bills -> Bill Editor Stage 1 -> inline Back to Bills
    fireEvent.click(
      screen.getByRole("button", { name: /Lanjut ke Daftar Tagihan/i }),
    );
    fireEvent.click(await screen.findByRole("button", { name: /Isi Manual/i }));
    expect(
      await screen.findByRole("heading", { name: "Tagihan 1" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Daftar Tagihan$/i }));
    expect(
      screen.getByRole("heading", { name: "Daftar Tagihan" }),
    ).toBeInTheDocument();

    // Create a bill and verify Indonesian "Custom" tab label (no "Khusus")
    fireEvent.click(screen.getByRole("button", { name: /Isi Manual/i }));
    fireEvent.change(await screen.findByLabelText("Nama Tagihan"), {
      target: { value: "Kopi Pagi" },
    });
    fireEvent.change(screen.getByLabelText("Total Struk"), {
      target: { value: "50000" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Tambah Item Pesanan/i }),
    );
    fireEvent.change(screen.getByLabelText("Nama menu / pesanan"), {
      target: { value: "Kopi Susu" },
    });
    fireEvent.change(screen.getByLabelText("Harga Item"), {
      target: { value: "50000" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Pilih Metode Bagi/i }),
    );

    expect(screen.getByRole("tab", { name: "Custom" })).toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "Khusus" }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Konfirmasi Tagihan/i }),
    );

    // Bills -> Payment -> inline Back to Bills
    fireEvent.click(
      screen.getByRole("button", { name: /Lanjut ke Pembayaran/i }),
    );
    expect(
      await screen.findByRole("heading", { name: "Informasi Pembayaran" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Daftar Tagihan$/i }));
    expect(
      screen.getByRole("heading", { name: "Daftar Tagihan" }),
    ).toBeInTheDocument();

    // Bills -> Payment -> Summary -> inline Back to Payment
    fireEvent.click(
      screen.getByRole("button", { name: /Lanjut ke Pembayaran/i }),
    );
    const dest1 = await screen.findByRole("region", { name: "Tujuan 1" });
    fireEvent.click(within(dest1).getByRole("button", { name: "BCA" }));
    fireEvent.change(within(dest1).getByLabelText("No. Rekening"), {
      target: { value: "1234567890" },
    });
    fireEvent.change(within(dest1).getByLabelText("Atas Nama (a.n.)"), {
      target: { value: "Andi" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Konfirmasi & Lihat Ringkasan/i }),
    );
    expect(
      await screen.findByRole("heading", { name: "Rincian Per Anggota" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Pembayaran$/i }));
    expect(
      screen.getByRole("heading", { name: "Informasi Pembayaran" }),
    ).toBeInTheDocument();
  });

  it("preserves scanned receipt photo, sub-items, and member assignments when navigating away and resuming, and persists receipt after confirming", async () => {
    vi.spyOn(extractReceiptModule, "extractReceiptData").mockResolvedValueOnce({
      ok: true,
      data: {
        billName: "Warung Nasgor",
        referenceTotal: 30000,
        items: [
          {
            name: "Nasi Goreng",
            price: 25000,
            discount: 0,
            subItems: [{ name: "Telur", price: 5000 }],
          },
        ],
        tax: 0,
        serviceFee: 0,
        globalDiscount: 0,
        deliveryFee: 0,
        customComponents: [],
      },
    });

    render(<App initialLanguage="id" />);

    fireEvent.click(screen.getByRole("button", { name: /Buat Tagihan/i }));
    const memberInput = await screen.findByLabelText("Tambah Anggota");
    const addBtn = screen.getByRole("button", { name: /^Tambah$/i });
    for (const name of ["Andi", "Budi"]) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(
      screen.getByRole("button", { name: /Lanjut ke Daftar Tagihan/i }),
    );

    // Scan receipt -> lands on bill-editor with receipt reference + Nasi Goreng + sub-item Telur
    fireEvent.click(
      await screen.findByRole("button", { name: /Scan Struk/i }),
    );
    const fileInput = (await screen.findByTestId(
      "receipt-file-input",
    )) as HTMLInputElement;
    fireEvent.change(fileInput, {
      target: {
        files: [new File(["receipt-bytes"], "nasgor.png", { type: "image/png" })],
      },
    });
    await screen.findByAltText("Pratinjau Foto Struk");
    fireEvent.click(
      screen.getByRole("button", { name: /Gunakan Foto & Isi Tagihan/i }),
    );

    expect(
      await screen.findByRole("heading", { name: "Tagihan 1" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Foto Struk Referensi")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Telur")).toBeInTheDocument();

    // Advance to Stage 2, search by sub-item "Telur", pick Nasi Goreng for Andi
    fireEvent.click(
      await screen.findByRole("button", {
        name: /Pilih Metode Bagi/i,
      }),
    );
    const andiHeader = screen.getByRole("button", { name: /Andi/i });
    const andiPanel = document.getElementById(
      andiHeader.getAttribute("aria-controls") ?? "",
    ) as HTMLElement;
    const andiSearch = within(andiPanel).getByLabelText("Cari menu untuk Andi");
    fireEvent.change(andiSearch, { target: { value: "Telur" } });
    fireEvent.click(
      within(andiPanel).getByRole("checkbox", { name: /Nasi Goreng/i }),
    );

    // Navigate away via floating nav menu -> Anggota -> Daftar Tagihan
    fireEvent.click(
      screen.getByRole("button", { name: "Menu navigasi utama" }),
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Anggota" }));
    expect(
      await screen.findByRole("heading", { name: "Pilih Anggota" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Lanjut ke Daftar Tagihan/i }),
    );
    expect(
      await screen.findByRole("heading", { name: "Daftar Tagihan" }),
    ).toBeInTheDocument();

    // Pending draft recovery card is visible with receipt tag; creation options are hidden
    const draftCard = screen.getByRole("region", {
      name: "Draft Belum Disimpan",
    });
    expect(draftCard).toHaveTextContent("Warung Nasgor");
    expect(draftCard).toHaveTextContent("Ada foto struk");
    expect(screen.queryByText("Belum ada tagihan")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Isi Manual/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Scan Struk/i }),
    ).not.toBeInTheDocument();
    fireEvent.click(within(draftCard).getByRole("button", { name: /Lanjutkan/i }));

    expect(
      await screen.findByRole("heading", { name: "Tagihan 1" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Foto Struk Referensi")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Telur")).toBeInTheDocument();

    // Confirm bill -> edit saved bill -> receipt photo is still attached
    fireEvent.click(
      await screen.findByRole("button", {
        name: /Pilih Metode Bagi/i,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Komponen & Pratinjau/i }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Konfirmasi Tagihan/i }),
    );

    expect(
      await screen.findByRole("heading", { name: "Daftar Tagihan" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Buat Tagihan$/i }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /Ubah tagihan Warung Nasgor/i }),
    );
    expect(
      await screen.findByRole("heading", { name: "Ubah Tagihan" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Foto Struk Referensi")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Telur")).toBeInTheDocument();
  });
});
