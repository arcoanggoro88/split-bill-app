import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { LanguageProvider } from "../../../../../../../app/providers/LanguageProvider";
import { splitzMuiTheme } from "../../../../../../../app/theme";
import { BillItem } from "../../../../../../../shared/types/bill.types";
import { ItemShareSheet } from "../components/ItemShareSheet";

const MEMBERS = [
  { id: "m1", name: "Andi" },
  { id: "m2", name: "Budi" },
  { id: "m3", name: "Citra" },
];

function renderSheet(item: BillItem, onSave = vi.fn(), onClose = vi.fn()) {
  render(
    <ThemeProvider theme={splitzMuiTheme}>
      <LanguageProvider initialLanguage="id">
        <ItemShareSheet
          item={item}
          members={MEMBERS}
          onClose={onClose}
          onSave={onSave}
        />
      </LanguageProvider>
    </ThemeProvider>,
  );
  return { onSave, onClose };
}

describe("ItemShareSheet", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.cookie = "splitz_lang=; max-age=0; path=/";
  });

  it("splits a Rp 10.000 Rawon 80/20 by Persentase, auto-completing the second member, and hides Rata", () => {
    const { onSave } = renderSheet({
      id: "i1",
      name: "Rawon",
      price: 10000,
      discount: 0,
      assignedMemberIds: ["m1", "m2"],
    });

    const dialog = screen.getByRole("dialog", { name: "Atur Pembagian" });
    expect(
      within(dialog).queryByRole("radio", { name: "Rata" }),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).getByRole("radio", { name: "Persentase" }),
    ).toHaveAttribute("aria-checked", "true");

    const andi = within(dialog).getByLabelText("Pembagian Andi");
    const budi = within(dialog).getByLabelText("Pembagian Budi");
    expect(andi).toHaveValue("50");

    fireEvent.change(andi, { target: { value: "80" } });
    expect(budi).toHaveValue("20");
    expect(within(dialog).getByText("Pembagian sudah pas")).toBeInTheDocument();

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Simpan pembagian" }),
    );
    expect(onSave).toHaveBeenCalledWith("i1", {
      shareMode: "percent",
      shares: { m1: 80, m2: 20 },
    });
  });

  it("blocks saving until three-way percentage splits add up to 100", () => {
    const { onSave } = renderSheet({
      id: "i1",
      name: "Pizza",
      price: 90000,
      discount: 0,
      assignedMemberIds: ["m1", "m2", "m3"],
    });

    const dialog = screen.getByRole("dialog", { name: "Atur Pembagian" });

    fireEvent.change(within(dialog).getByLabelText("Pembagian Andi"), {
      target: { value: "50" },
    });
    fireEvent.change(within(dialog).getByLabelText("Pembagian Budi"), {
      target: { value: "30" },
    });
    fireEvent.change(within(dialog).getByLabelText("Pembagian Citra"), {
      target: { value: "10" },
    });

    expect(within(dialog).getByText("Kurang 10%")).toBeInTheDocument();
    const save = within(dialog).getByRole("button", {
      name: "Simpan pembagian",
    });
    expect(save).toBeDisabled();

    fireEvent.change(within(dialog).getByLabelText("Pembagian Citra"), {
      target: { value: "20" },
    });
    expect(save).toBeEnabled();
    fireEvent.click(save);
    expect(onSave).toHaveBeenCalledWith("i1", {
      shareMode: "percent",
      shares: { m1: 50, m2: 30, m3: 20 },
    });
  });

  it("converts Persentase to Harga and supports Samakan pembagian", () => {
    const { onSave } = renderSheet({
      id: "i1",
      name: "Rawon",
      price: 10000,
      discount: 0,
      shareMode: "percent",
      shares: { m1: 80, m2: 20 },
      assignedMemberIds: ["m1", "m2"],
    });

    const dialog = screen.getByRole("dialog", { name: "Atur Pembagian" });
    fireEvent.click(within(dialog).getByRole("radio", { name: "Harga" }));
    expect(within(dialog).getByLabelText("Pembagian Andi")).toHaveValue(
      "8.000",
    );
    expect(within(dialog).getByLabelText("Pembagian Budi")).toHaveValue(
      "2.000",
    );

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Samakan pembagian" }),
    );
    expect(within(dialog).getByLabelText("Pembagian Andi")).toHaveValue(
      "5.000",
    );
    expect(within(dialog).getByLabelText("Pembagian Budi")).toHaveValue(
      "5.000",
    );

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Simpan pembagian" }),
    );
    expect(onSave).toHaveBeenCalledWith("i1", {
      shareMode: "amount",
      shares: { m1: 5000, m2: 5000 },
    });
  });

  it("slides up with Tailwind transform transition and slides down cleanly on Escape", async () => {
    const { onClose } = renderSheet({
      id: "i1",
      name: "Rawon",
      price: 10000,
      discount: 0,
      assignedMemberIds: ["m1", "m2"],
    });

    const dialog = screen.getByRole("dialog", { name: "Atur Pembagian" });
    expect(dialog).toHaveClass(
      "transform-gpu",
      "transition-transform",
      "duration-300",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(dialog).toHaveClass("translate-y-full");

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
});

