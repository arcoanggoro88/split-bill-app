import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { LanguageProvider } from "../../../../app/providers/LanguageProvider";
import { splitzMuiTheme } from "../../../../app/theme";
import { createEmptyBillEntry } from "../../../../shared/types/bill.types";
import { calculateSplit } from "../../utils/calculateSplit";
import { SplitCalculatorStep } from "../SplitCalculatorStep";

function renderCalculatorWithReceipt() {
  const members = [
    { id: "m1", name: "Andi" },
    { id: "m2", name: "Budi" },
  ];
  const draft = {
    ...createEmptyBillEntry("bill", ["m1", "m2"]),
    billName: "Ramen Night",
    referenceTotal: 198000,
  };
  const calculation = calculateSplit({
    mode: draft.splitMode,
    referenceTotal: draft.referenceTotal,
    members,
    assignedMemberIds: draft.assignedMemberIds,
    items: draft.items,
    components: draft.components,
  });

  return render(
    <ThemeProvider theme={splitzMuiTheme}>
      <LanguageProvider>
        <SplitCalculatorStep
          members={members}
          draft={draft}
          isEditing={false}
          receiptImage="data:image/jpeg;base64,QUJD"
          calculation={calculation}
          onUpdateDraft={vi.fn()}
          onModeChange={vi.fn()}
          onAddItem={vi.fn()}
          onUpdateItem={vi.fn()}
          onRemoveItem={vi.fn()}
          onUpdateComponents={vi.fn()}
          onBack={vi.fn()}
          onConfirmBill={vi.fn()}
          onShowToast={vi.fn()}
        />
      </LanguageProvider>
    </ThemeProvider>,
  );
}

describe("SplitCalculatorStep Receipt Fullscreen Viewer", () => {
  it("keeps no fullscreen button in collapsed header, opens full-screen from expanded image with zoom controls, and closes cleanly", async () => {
    renderCalculatorWithReceipt();

    const expandToggle = screen.getByRole("button", {
      name: /Foto Struk Referensi/i,
    });
    expect(expandToggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: "Lihat layar penuh" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Expand inline card
    fireEvent.click(expandToggle);
    expect(expandToggle).toHaveAttribute("aria-expanded", "true");

    // Clicking the receipt image itself must NOT open full-screen
    const imgs = screen.getAllByAltText("Foto Struk Referensi");
    fireEvent.click(imgs[imgs.length - 1]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Only clicking the dedicated fullscreen icon button opens full-screen
    const fullscreenBtn = screen.getByRole("button", {
      name: "Lihat layar penuh",
    });
    fireEvent.click(fullscreenBtn);

    const dialog = screen.getByRole("dialog", {
      name: "Foto Struk Referensi",
    });
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText("Total Referensi: Rp 198.000"),
    ).toBeInTheDocument();

    const zoomResetBtn = within(dialog).getByRole("button", {
      name: "Reset zoom",
    });
    const zoomInBtn = within(dialog).getByRole("button", {
      name: "Perbesar",
    });
    const zoomOutBtn = within(dialog).getByRole("button", {
      name: "Perkecil",
    });

    expect(zoomResetBtn).toHaveTextContent("100%");
    expect(zoomOutBtn).toBeDisabled();

    fireEvent.click(zoomInBtn);
    expect(zoomResetBtn).toHaveTextContent("150%");
    expect(zoomOutBtn).toBeEnabled();

    fireEvent.click(zoomOutBtn);
    expect(zoomResetBtn).toHaveTextContent("100%");

    fireEvent.click(within(dialog).getByRole("button", { name: "Tutup" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
