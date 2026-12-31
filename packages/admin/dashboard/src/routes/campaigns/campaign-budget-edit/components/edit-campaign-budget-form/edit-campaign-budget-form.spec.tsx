// @vitest-environment jsdom
import { AdminCampaign } from "@medusajs/types"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ReactNode } from "react"
import { FormProvider, UseFormReturn } from "react-hook-form"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  language: "en",
  updateCampaign: vi.fn(),
}))

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: mocks.language },
  }),
}))

vi.mock("../../../../../components/modals", () => {
  const Passthrough = ({ children }: { children?: ReactNode }) => (
    <div>{children}</div>
  )

  return {
    RouteDrawer: {
      Form: ({
        form,
        children,
      }: {
        form: UseFormReturn
        children: ReactNode
      }) => <FormProvider {...form}>{children}</FormProvider>,
      Body: Passthrough,
      Footer: Passthrough,
      Close: Passthrough,
    },
    useRouteModal: () => ({ handleSuccess: vi.fn() }),
  }
})

vi.mock("../../../../../hooks/api/campaigns", () => ({
  useUpdateCampaign: () => ({
    mutateAsync: mocks.updateCampaign,
    isPending: false,
  }),
}))

import { EditCampaignBudgetForm } from "./edit-campaign-budget-form"

const renderForm = (limit: number | null) => {
  render(
    <EditCampaignBudgetForm
      campaign={
        {
          id: "procamp_1",
          budget: { type: "spend", currency_code: "usd", limit },
        } as AdminCampaign
      }
    />
  )

  return screen.getByRole<HTMLInputElement>("textbox")
}

const save = async () => {
  await userEvent.click(screen.getByRole("button", { name: "actions.save" }))
  await waitFor(() => expect(mocks.updateCampaign).toHaveBeenCalled())

  return mocks.updateCampaign.mock.calls[0][0].budget.limit
}

beforeEach(() => {
  mocks.language = "en"
})

afterEach(() => {
  cleanup()
  mocks.updateCampaign.mockReset()
})

describe("EditCampaignBudgetForm", () => {
  it("should keep the decimals of a typed spend limit", async () => {
    const input = renderForm(null)

    await userEvent.type(input, "99.50")

    expect(input.value).toBe("99.50")
    expect(await save()).toBe(99.5)
  })

  it("should read the decimal separator of the admin language", async () => {
    mocks.language = "de"
    const input = renderForm(null)

    await userEvent.type(input, "1234,05")

    expect(input.value).toBe("1.234,05")
    expect(await save()).toBe(1234.05)
  })

  it("should not round an existing spend limit when it is saved again", async () => {
    const input = renderForm(99.5)

    await userEvent.click(input)

    expect(await save()).toBe(99.5)
  })

  it("should remove the spend limit when it is cleared", async () => {
    const input = renderForm(99.5)

    await userEvent.clear(input)

    expect(input.value).toBe("")
    expect(await save()).toBeNull()
  })
})
