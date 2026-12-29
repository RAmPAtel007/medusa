// @vitest-environment jsdom
import React from "react"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Settings } from "./settings"

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock("../../../components/modals", () => {
  const Passthrough = ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  )

  return {
    RouteDrawer: Object.assign(Passthrough, {
      Header: Passthrough,
      Title: Passthrough,
      Body: Passthrough,
    }),
  }
})

vi.mock("../../../hooks/api/translations", () => ({
  useTranslationSettings: () => ({
    translation_settings: undefined,
    isPending: true,
    isError: false,
    error: null,
  }),
}))

vi.mock(
  "./components/batch-translation-settings-form/batch-translation-settings-form",
  () => ({ BatchTranslationSettingsForm: () => null })
)

describe("translation Settings", () => {
  afterEach(cleanup)

  it("should translate the drawer heading", () => {
    render(<Settings />)

    expect(screen.getByText("translations.settings.header")).toBeTruthy()
  })
})
