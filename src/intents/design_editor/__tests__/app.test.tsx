import { useFeatureSupport } from "@canva/app-hooks";
import { addElementAtCursor, addElementAtPoint } from "@canva/design";
import type { Feature } from "@canva/platform";
import { requestOpenExternalUrl } from "@canva/platform";
import { fireEvent, screen } from "@testing-library/react";
import { App, normalizeRewuuFormUrl } from "src/intents/design_editor/app";
import { renderInTestProvider } from "src/utils/test_render";

jest.mock("@canva/app-hooks");

describe("normalizeRewuuFormUrl", () => {
  it("accepts Rewuu form links with or without a protocol", () => {
    expect(normalizeRewuuFormUrl("https://rewuu.com/f/ab12Cd")).toBe(
      "https://rewuu.com/f/ab12Cd",
    );
    expect(normalizeRewuuFormUrl("rewuu.com/f/ab12Cd")).toBe(
      "https://rewuu.com/f/ab12Cd",
    );
    expect(normalizeRewuuFormUrl("  https://www.rewuu.com/f/ab12Cd  ")).toBe(
      "https://www.rewuu.com/f/ab12Cd",
    );
  });

  it("rejects other hosts, paths, and protocols", () => {
    expect(normalizeRewuuFormUrl("")).toBeNull();
    expect(normalizeRewuuFormUrl("https://example.com/f/ab12Cd")).toBeNull();
    expect(normalizeRewuuFormUrl("https://rewuu.com/other/ab12Cd")).toBeNull();
    expect(normalizeRewuuFormUrl("http://rewuu.com/f/ab12Cd")).toBeNull();
    expect(normalizeRewuuFormUrl("not a link")).toBeNull();
  });
});

describe("Rewuu Feedback Forms app", () => {
  const mockIsSupported = jest.fn();
  const mockUseFeatureSupport = jest.mocked(useFeatureSupport);
  const mockRequestOpenExternalUrl = jest.mocked(requestOpenExternalUrl);

  beforeEach(() => {
    jest.resetAllMocks();
    mockIsSupported.mockImplementation(
      (fn: Feature) => fn === addElementAtPoint,
    );
    mockUseFeatureSupport.mockReturnValue(mockIsSupported);
    mockRequestOpenExternalUrl.mockResolvedValue({ status: "completed" });
  });

  const enterFormUrl = (value: string) => {
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value } });
  };

  it("keeps the preview button disabled until a valid link is entered", () => {
    renderInTestProvider(<App />);

    expect(
      screen
        .getByRole("button", { name: "Preview form" })
        .getAttribute("aria-disabled"),
    ).toBe("true");

    enterFormUrl("https://example.com/f/nope");
    expect(
      screen
        .getByRole("button", { name: "Preview form" })
        .getAttribute("aria-disabled"),
    ).toBe("true");

    enterFormUrl("https://rewuu.com/f/ab12Cd");
    expect(
      screen
        .getByRole("button", { name: "Preview form" })
        .getAttribute("aria-disabled"),
    ).not.toBe("true");
  });

  it("opens the Rewuu form link when Preview is clicked", () => {
    renderInTestProvider(<App />);
    enterFormUrl("rewuu.com/f/ab12Cd");

    fireEvent.click(screen.getByRole("button", { name: "Preview form" }));

    expect(mockRequestOpenExternalUrl).toHaveBeenCalledWith({
      url: "https://rewuu.com/f/ab12Cd",
    });
  });

  it("adds a text element with the form link", () => {
    renderInTestProvider(<App />);
    enterFormUrl("https://rewuu.com/f/ab12Cd");

    fireEvent.click(screen.getByRole("button", { name: "Add link to design" }));

    expect(addElementAtPoint).toHaveBeenCalledWith({
      type: "text",
      children: ["Share your feedback: https://rewuu.com/f/ab12Cd"],
    });
    expect(addElementAtCursor).not.toHaveBeenCalled();
  });
});
