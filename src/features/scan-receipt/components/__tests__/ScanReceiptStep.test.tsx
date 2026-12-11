import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { LanguageProvider } from "../../../../app/providers/LanguageProvider";
import { splitzMuiTheme } from "../../../../app/theme";
import { ScanReceiptStep } from "../ScanReceiptStep";

function renderScanReceipt(
  props?: Partial<React.ComponentProps<typeof ScanReceiptStep>>,
) {
  const onBack = vi.fn<() => void>(props?.onBack);
  const onConfirmPhoto = vi.fn<(imageDataUrl: string) => void>(
    props?.onConfirmPhoto,
  );
  const onShowToast = vi.fn<(message: string) => void>(props?.onShowToast);

  return {
    onBack,
    onConfirmPhoto,
    onShowToast,
    ...render(
      <ThemeProvider theme={splitzMuiTheme}>
        <LanguageProvider>
          <ScanReceiptStep
            initialImage={props?.initialImage ?? null}
            isAnalyzing={props?.isAnalyzing}
            errorMessage={props?.errorMessage}
            onDismissError={props?.onDismissError}
            onBack={onBack}
            onConfirmPhoto={onConfirmPhoto}
            onShowToast={onShowToast}
          />
        </LanguageProvider>
      </ThemeProvider>,
    ),
  };
}

describe("ScanReceiptStep", () => {
  const originalMediaDevices = navigator.mediaDevices;

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: originalMediaDevices,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it("renders camera unavailable fallback cleanly when mediaDevices is absent and exposes gallery upload", () => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: undefined,
      configurable: true,
    });

    renderScanReceipt();

    expect(screen.getByText("Kamera tidak tersedia")).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /Pilih dari Galeri/i }).length,
    ).toBeGreaterThanOrEqual(1);
  });

  it("shows photo preview on valid image upload, supports Retake, and confirms photo", async () => {
    const { onConfirmPhoto } = renderScanReceipt();

    const fileInput = screen.getByTestId(
      "receipt-file-input",
    ) as HTMLInputElement;
    const validFile = new File(["fake-image-bytes"], "struk.png", {
      type: "image/png",
    });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    const previewImg = await screen.findByAltText("Pratinjau Foto Struk");
    expect(previewImg).toBeInTheDocument();
    expect(previewImg.getAttribute("src")).toMatch(/^data:image\/png;base64,/);

    // Retake clears preview and returns to viewfinder fallback
    fireEvent.click(screen.getByRole("button", { name: /Ambil Ulang/i }));
    expect(
      screen.queryByAltText("Pratinjau Foto Struk"),
    ).not.toBeInTheDocument();

    // Upload again and confirm photo
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    await screen.findByAltText("Pratinjau Foto Struk");

    fireEvent.click(
      screen.getByRole("button", { name: /Gunakan Foto & Isi Tagihan/i }),
    );
    expect(onConfirmPhoto).toHaveBeenCalledTimes(1);
    expect(onConfirmPhoto.mock.calls[0][0]).toMatch(/^data:image\/png;base64,/);
  });

  it("rejects non-image files with a toast error and does not open preview", () => {
    const { onShowToast } = renderScanReceipt();

    const fileInput = screen.getByTestId(
      "receipt-file-input",
    ) as HTMLInputElement;
    const textFile = new File(["plain text"], "notes.txt", {
      type: "text/plain",
    });

    fireEvent.change(fileInput, { target: { files: [textFile] } });

    expect(onShowToast).toHaveBeenCalledWith(
      "Pilih file gambar yang valid (JPG, PNG, WEBP).",
    );
    expect(
      screen.queryByAltText("Pratinjau Foto Struk"),
    ).not.toBeInTheDocument();
  });

  it("starts camera stream when getUserMedia succeeds and stops tracks on Back", async () => {
    const stopMock = vi.fn();
    const fakeStream = {
      getTracks: () => [{ stop: stopMock }],
    } as unknown as MediaStream;

    const playMock = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();

    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: vi.fn().mockResolvedValue(fakeStream),
      },
      configurable: true,
    });

    const { onBack, unmount } = renderScanReceipt();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Ambil Foto/i }),
      ).toBeInTheDocument();
    });
    expect(playMock).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /^Kembali$/i }));
    expect(stopMock).toHaveBeenCalled();
    expect(onBack).toHaveBeenCalledTimes(1);

    unmount();
  });

  it("shows loading only inside the primary button (no extra status badge) when isAnalyzing is true", () => {
    renderScanReceipt({
      initialImage: "data:image/jpeg;base64,QUJD",
      isAnalyzing: true,
    });

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Ambil Ulang/i }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: /Ganti Foto/i })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /Menganalisa struk.../i }),
    ).toBeDisabled();
  });

  it("renders a not-a-receipt alert and dismisses it on retake", () => {
    const onDismissError = vi.fn();
    renderScanReceipt({
      initialImage: "data:image/jpeg;base64,QUJD",
      errorMessage: "Gambar ini bukan struk.",
      onDismissError,
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Gambar ini bukan struk.",
    );
    fireEvent.click(screen.getByRole("button", { name: /Ambil Ulang/i }));
    expect(onDismissError).toHaveBeenCalledTimes(1);
  });
});
