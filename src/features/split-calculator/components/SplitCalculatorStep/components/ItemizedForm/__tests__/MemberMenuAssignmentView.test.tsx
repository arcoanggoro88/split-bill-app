import React, { useMemo, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { LanguageProvider } from "../../../../../../../app/providers/LanguageProvider";
import { splitzMuiTheme } from "../../../../../../../app/theme";
import { DEFAULT_RECEIPT_COMPONENTS } from "../../../../../../../shared/constants/defaults";
import {
  BillItem,
  Language,
  Member,
} from "../../../../../../../shared/types/bill.types";
import { calculateSplit } from "../../../../../utils/calculateSplit";
import { MemberMenuAssignmentView } from "../components/MemberMenuAssignmentView";

const SAMPLE_MEMBERS: Member[] = [
  { id: "m1", name: "Andi" },
  { id: "m2", name: "Budi" },
];

const SAMPLE_ITEMS: BillItem[] = [
  {
    id: "i1",
    name: "Ramen Ayam",
    price: 50000,
    discount: 0,
    assignedMemberIds: [],
  },
  {
    id: "i2",
    name: "Es Teh Manis",
    price: 15000,
    discount: 5000,
    assignedMemberIds: [],
  },
  {
    id: "i3",
    name: "Gyoza",
    price: 30000,
    discount: 0,
    assignedMemberIds: [],
  },
];

function Harness({
  initialItems = SAMPLE_ITEMS,
  initialLanguage = "id",
  onOpenMenuBoard = vi.fn(),
}: {
  initialItems?: BillItem[];
  initialLanguage?: Language;
  onOpenMenuBoard?: () => void;
}) {
  const [items, setItems] = useState<BillItem[]>(initialItems);
  const validMemberIdSet = useMemo(
    () => new Set(SAMPLE_MEMBERS.map((m) => m.id)),
    [],
  );

  const calculation = useMemo(
    () =>
      calculateSplit({
        mode: "itemized",
        referenceTotal: 90000,
        members: SAMPLE_MEMBERS,
        items,
        components: DEFAULT_RECEIPT_COMPONENTS,
      }),
    [items],
  );

  const handleToggleItemForMember = (itemId: string, memberId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const exists = item.assignedMemberIds.includes(memberId);
        return {
          ...item,
          assignedMemberIds: exists
            ? item.assignedMemberIds.filter((id) => id !== memberId)
            : [...item.assignedMemberIds, memberId],
        };
      }),
    );
  };

  const handleSetItemsForMember = (
    memberId: string,
    itemIds: string[],
    selected: boolean,
  ) => {
    const idSet = new Set(itemIds);
    setItems((prev) =>
      prev.map((item) => {
        if (!idSet.has(item.id)) return item;
        const exists = item.assignedMemberIds.includes(memberId);
        if (selected) {
          return exists
            ? item
            : { ...item, assignedMemberIds: [...item.assignedMemberIds, memberId] };
        }
        return exists
          ? {
              ...item,
              assignedMemberIds: item.assignedMemberIds.filter((id) => id !== memberId),
            }
          : item;
      }),
    );
  };

  return (
    <ThemeProvider theme={splitzMuiTheme}>
      <LanguageProvider initialLanguage={initialLanguage}>
        <MemberMenuAssignmentView
          members={SAMPLE_MEMBERS}
          items={items}
          validMemberIdSet={validMemberIdSet}
          calculation={calculation}
          onToggleItemForMember={handleToggleItemForMember}
          onSetItemsForMember={handleSetItemsForMember}
          onOpenMenuBoard={onOpenMenuBoard}
        />
      </LanguageProvider>
    </ThemeProvider>
  );
}

function getPanelForMember(name: RegExp) {
  const header = screen.getByRole("button", { name });
  const panelId = header.getAttribute("aria-controls") ?? "";
  return {
    header,
    panel: document.getElementById(panelId) as HTMLElement,
  };
}

describe("MemberMenuAssignmentView", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.cookie = "splitz_lang=; max-age=0; path=/";
  });

  it("expands the first member by default and toggles individual members without an expand-all button", () => {
    render(<Harness />);

    const andiHeader = screen.getByRole("button", { name: /Andi/i });
    const budiHeader = screen.getByRole("button", { name: /Budi/i });

    expect(andiHeader).toHaveAttribute("aria-expanded", "true");
    expect(budiHeader).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: /Buka semua|Tutup semua/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(budiHeader);
    expect(budiHeader).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(andiHeader);
    expect(andiHeader).toHaveAttribute("aria-expanded", "false");
  });

  it("filters each member's menu list independently without affecting sibling members", () => {
    render(<Harness />);

    const { panel: andiPanel } = getPanelForMember(/Andi/i);
    const { header: budiHeader, panel: budiPanel } = getPanelForMember(/Budi/i);
    fireEvent.click(budiHeader);

    const andiSearch = within(andiPanel).getByLabelText("Cari menu untuk Andi");
    fireEvent.change(andiSearch, { target: { value: "ramen" } });

    expect(
      within(andiPanel).getByText("Menampilkan 1 dari 3 menu"),
    ).toBeInTheDocument();
    expect(
      within(andiPanel).getByRole("checkbox", { name: /Ramen Ayam/i }),
    ).toBeInTheDocument();
    expect(
      within(andiPanel).queryByRole("checkbox", { name: /Gyoza/i }),
    ).not.toBeInTheDocument();

    // Budi's menu list remains completely unfiltered
    expect(
      within(budiPanel).getByRole("checkbox", { name: /Ramen Ayam/i }),
    ).toBeInTheDocument();
    expect(
      within(budiPanel).getByRole("checkbox", { name: /Es Teh Manis/i }),
    ).toBeInTheDocument();
    expect(
      within(budiPanel).getByRole("checkbox", { name: /Gyoza/i }),
    ).toBeInTheDocument();
  });

  it("shows empty search state and clears query via both Escape key and reset button", () => {
    render(<Harness />);
    const { panel: andiPanel } = getPanelForMember(/Andi/i);
    const andiSearch = within(andiPanel).getByLabelText("Cari menu untuk Andi");

    fireEvent.change(andiSearch, { target: { value: "sushi" } });
    expect(
      within(andiPanel).getByText('Menu "sushi" tidak ditemukan'),
    ).toBeInTheDocument();

    // Reset via button
    fireEvent.click(
      within(andiPanel).getByRole("button", { name: "Hapus pencarian" }),
    );
    expect(andiSearch).toHaveValue("");
    expect(
      within(andiPanel).getByRole("checkbox", { name: /Ramen Ayam/i }),
    ).toBeInTheDocument();

    // Reset via Escape key
    fireEvent.change(andiSearch, { target: { value: "gyo" } });
    expect(
      within(andiPanel).queryByRole("checkbox", { name: /Ramen Ayam/i }),
    ).not.toBeInTheDocument();
    fireEvent.keyDown(andiSearch, { key: "Escape" });
    expect(andiSearch).toHaveValue("");
    expect(
      within(andiPanel).getByRole("checkbox", { name: /Ramen Ayam/i }),
    ).toBeInTheDocument();
  });

  it("supports shared item calculation and select-all / clear-all without header status banner", () => {
    render(<Harness />);

    expect(
      screen.queryByText(/pesanan yang belum dipilih|Semua menu sudah dipesan/i),
    ).not.toBeInTheDocument();

    const { panel: andiPanel } = getPanelForMember(/Andi/i);
    const { header: budiHeader, panel: budiPanel } = getPanelForMember(/Budi/i);
    fireEvent.click(budiHeader);

    // Select all for Andi
    fireEvent.click(within(andiPanel).getByRole("button", { name: "Semua" }));
    expect(
      within(andiPanel).getByRole("button", { name: "Hapus pilihan" }),
    ).toBeInTheDocument();

    // Share Ramen Ayam with Budi -> Rp 25.000 each
    fireEvent.click(
      within(budiPanel).getByRole("checkbox", { name: /Ramen Ayam/i }),
    );
    const andiRamenBtn = within(andiPanel).getByRole("checkbox", {
      name: /Ramen Ayam/i,
    });
    expect(andiRamenBtn).toHaveTextContent("Dibagi 2 orang");
    expect(andiRamenBtn).toHaveTextContent("Rp 25.000");

    // Clear all selections for Andi
    fireEvent.click(
      within(andiPanel).getByRole("button", { name: "Hapus pilihan" }),
    );
    expect(
      within(andiPanel).getByRole("button", { name: "Semua" }),
    ).toBeInTheDocument();
  });

  it("renders EN locale copy cleanly and handles empty items state", () => {
    const onOpenMenuBoard = vi.fn();
    render(
      <Harness
        initialItems={[]}
        initialLanguage="en"
        onOpenMenuBoard={onOpenMenuBoard}
      />,
    );

    expect(
      screen.getByRole("region", { name: "Assign Menu by Person" }),
    ).toBeInTheDocument();
    expect(screen.getByText("No items added yet")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open Order List" }));
    expect(onOpenMenuBoard).toHaveBeenCalledTimes(1);
  });
});
