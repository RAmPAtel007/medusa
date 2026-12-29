// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { afterEach, describe, expect, it, vi } from "vitest"

import { CampaignSection } from "./campaign-section"

const mocks = vi.hoisted(() => ({ canUpdate: true }))

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock("../../../../../hooks/use-resource-permissions", () => ({
  useCampaignPermissions: () => ({ canUpdate: mocks.canUpdate }),
  usePromotionPermissions: () => ({ canUpdate: mocks.canUpdate }),
}))

vi.mock("../../../../../components/common/action-menu", () => ({
  ActionMenu: () => null,
}))

vi.mock("../../../../../components/common/date-range-display", () => ({
  DateRangeDisplay: () => null,
}))

const renderSection = () =>
  render(
    <MemoryRouter>
      <CampaignSection campaign={null} />
    </MemoryRouter>
  )

describe("CampaignSection", () => {
  afterEach(() => {
    cleanup()
    mocks.canUpdate = true
  })

  it("should translate the empty state when the promotion has no campaign", () => {
    renderSection()

    expect(screen.getByText("promotions.campaign.empty.title")).toBeTruthy()
    expect(
      screen.getByText("promotions.campaign.empty.description")
    ).toBeTruthy()
    expect(screen.getByText("promotions.campaign.empty.action")).toBeTruthy()
  })

  it("should not show the add action without update permissions", () => {
    mocks.canUpdate = false

    renderSection()

    expect(screen.getByText("promotions.campaign.empty.title")).toBeTruthy()
    expect(screen.queryByText("promotions.campaign.empty.action")).toBeNull()
  })
})
