import React, { useMemo, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { LanguageProvider } from "../../../../../../../app/providers/LanguageProvider";
import { splitzMuiTheme } from "../../../../../../../app/theme";
import { BillItem } from "../../../../../../../shared/types/bill.types";
import { WIZARD_HEADER_ACTION_SLOT_ID } from "../../../../../../../shared/components";
import { FloatingMenuTrigger } from "../components/FloatingMenuTrigger";
import { MenuBoardDialog } from "../components/MenuBoardDialog";

const INITIAL_ITEMS: BillItem[] = [
  {
    id: "i1",
    name: "Nasi Goreng",
    price: 35000,
    discount: 5000,
    assignedMemberIds: ["m1"],
  },
];

function MenuBoardHarness({
  initialItems = INITIAL_ITEMS,
  showValidation = false,
  billName = "Makan Siang",
}: {
  initialItems?: BillItem[];
  showValidation?: boolean;
  billName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<BillItem[]>(initialItems);
  const validMemberIdSet = useMemo(() => new Set(["m1", "m2"]), []);

  const hasError =
    showValidation &&
    (items.length === 0 ||
      items.some((item) => !item.name.trim() || item.price <= 0));

  return (
    <ThemeProvider theme={splitzMuiTheme}>
      <LanguageProvider initialLanguage="id">
        <FloatingMenuTrigger
          itemCount={items.length}
          hasValidationError={hasError}
          isOpen={open}
          onClick={() => setOpen(true)}
        />
        <MenuBoardDialog
          open={open}
          billName={billName}
          items={items}
          validMemberIdSet={validMemberIdSet}
          showValidation={showValidation}
          onClose={() => setOpen(false)}
          onAddItem={() =>
            setItems((prev) => [
              ...prev,
              {
                id: `i-${prev.length + 1}`,
                name: "",
                price: 0,
                discount: 0,
                assignedMemberIds: [],
              },
            ])
          }
          onUpdateItem={(id, patch) =>
            setItems((prev) =>
              prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
            )
          }
          onRemoveItem={(id) =>
            setItems((prev) => prev.filter((item) => item.id !== id))
          }
        />
      </LanguageProvider>
    </ThemeProvider>
  );
}

describe("FloatingMenuTrigger & MenuBoardDialog", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.cookie = "splitz_lang=; max-age=0; path=/";
  });

  it("opens from the floating pill, allows editing/adding/removing items with live subtotal, and closes via Done", async () => {
    render(<MenuBoardHarness />);

    const trigger = screen.getByRole("button", {
      name: "Buka daftar pesanan (1 item)",
    });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Daftar Pesanan" });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("Makan Siang")).toBeInTheDocument();
    expect(within(dialog).getByText("1 pesanan tercatat")).toBeInTheDocument();
    expect(within(dialog).getAllByText("Rp 30.000").length).toBeGreaterThanOrEqual(2);
    expect(within(dialog).getByText("1 orang")).toBeInTheDocument();

    // Add second menu item
    fireEvent.click(
      within(dialog).getByRole("button", { name: /Tambah Item Pesanan/i }),
    );
    expect(within(dialog).getByText("2 pesanan tercatat")).toBeInTheDocument();

    fireEvent.change(
      within(dialog).getAllByLabelText("Nama menu / pesanan")[1],
      { target: { value: "Es Jeruk" } },
    );
    fireEvent.change(within(dialog).getAllByLabelText("Harga Item")[1], {
      target: { value: "12000" },
    });
    expect(within(dialog).getAllByText("Rp 42.000").length).toBeGreaterThanOrEqual(2);

    // Delete first menu item
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Hapus Nasi Goreng" }),
    );
    expect(within(dialog).getByText("1 pesanan tercatat")).toBeInTheDocument();
    expect(within(dialog).getAllByText("Rp 12.000").length).toBeGreaterThanOrEqual(2);

    // Close via Done button
    fireEvent.click(within(dialog).getByRole("button", { name: "Selesai" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Daftar Pesanan" }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: "Buka daftar pesanan (1 item)" }),
    ).toBeInTheDocument();
  });

  it("shows empty state when opened with no items and closes cleanly on close button", async () => {
    render(<MenuBoardHarness initialItems={[]} showValidation />);

    const trigger = screen.getByRole("button", {
      name: "Buka daftar pesanan (0 item)",
    });
    expect(trigger).toHaveClass("border-red-300");

    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Daftar Pesanan" });
    expect(within(dialog).getByText("Belum ada pesanan")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Tutup" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Daftar Pesanan" }),
      ).not.toBeInTheDocument();
    });
  });

  it("portals into the top-right WizardHeader slot when present and falls back to fixed top-right otherwise", () => {
    const { unmount } = render(<MenuBoardHarness />);
    const fallbackTrigger = screen.getByRole("button", {
      name: "Buka daftar pesanan (1 item)",
    });
    expect(fallbackTrigger.parentElement).toHaveClass(
      "fixed",
      "top-3",
      "justify-end",
    );
    unmount();

    const slot = document.createElement("div");
    slot.id = WIZARD_HEADER_ACTION_SLOT_ID;
    document.body.appendChild(slot);

    try {
      render(<MenuBoardHarness />);
      const headerTrigger = screen.getByRole("button", {
        name: "Buka daftar pesanan (1 item)",
      });
      expect(slot.contains(headerTrigger)).toBe(true);
    } finally {
      slot.remove();
    }
  });
});
