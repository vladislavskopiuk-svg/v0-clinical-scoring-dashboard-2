import { describe, it, expect } from "vitest"
import { cn } from "@/lib/utils"

describe("cn (className merge utility)", () => {
  it("merges multiple class strings", () => {
    expect(cn("px-2", "py-4")).toBe("px-2 py-4")
  })

  it("resolves tailwind conflicts (last wins)", () => {
    const result = cn("px-2", "px-4")
    expect(result).toBe("px-4")
  })

  it("handles conditional classes", () => {
    const isActive = true
    const result = cn("base", isActive && "active")
    expect(result).toContain("active")
  })

  it("filters out falsy values", () => {
    const result = cn("base", false, null, undefined, "end")
    expect(result).toBe("base end")
  })

  it("returns empty string for no arguments", () => {
    expect(cn()).toBe("")
  })

  it("handles array input", () => {
    const result = cn(["px-2", "py-4"])
    expect(result).toBe("px-2 py-4")
  })
})
