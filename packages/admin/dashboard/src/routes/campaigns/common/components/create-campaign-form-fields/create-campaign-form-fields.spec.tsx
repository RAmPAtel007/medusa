// @vitest-environment jsdom
import { zodResolver } from "@hookform/resolvers/zod"
import { TooltipProvider } from "@medusajs/ui"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FormProvider, useForm } from "react-hook-form"
import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en" },
  }),
}))

vi.mock("../../../../../hooks/api/store", () => ({
  useStore: () => ({
    store: { supported_currencies: [{ currency_code: "usd" }] },
  }),
}))

vi.mock("../../../../../hooks/api/campaigns", () => ({
  useCreateCampaign: vi.fn(),
}))

vi.mock("../../../../../components/modals", () => ({
  RouteFocusModal: {},
  useRouteModal: vi.fn(),
}))

vi.mock("../../../../../components/inputs/combobox", () => ({
  Combobox: () => null,
}))

import { CreateCampaignFormFields } from "./create-campaign-form-fields"
import { DEFAULT_CAMPAIGN_VALUES } from "../../constants"
import { CreateCampaignSchema } from "../../../campaign-create/components/create-campaign-form/create-campaign-form"

const onSubmit = vi.fn()

const TestForm = () => {
  const form = useForm({
    defaultValues: {
      ...DEFAULT_CAMPAIGN_VALUES,
      name: "Summer",
      campaign_identifier: "summer",
    },
    resolver: zodResolver(CreateCampaignSchema),
  })

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit((data) => onSubmit(data))}>
        <CreateCampaignFormFields form={form} />
        <button
          type="button"
          onClick={() => form.setValue("budget.currency_code", "usd")}
        >
          use usd
        </button>
        <button type="submit">save</button>
      </form>
    </FormProvider>
  )
}

const renderSpendForm = async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
  render(
    <TooltipProvider>
      <TestForm />
    </TooltipProvider>
  )

  await userEvent.click(
    screen.getByRole("radio", { name: /campaigns.budget.type.spend.title/ })
  )
  await userEvent.click(screen.getByRole("button", { name: "use usd" }))

  return screen.getByRole<HTMLInputElement>("textbox", {
    name: "campaigns.budget.fields.limit",
  })
}

const save = async () => {
  await userEvent.click(screen.getByRole("button", { name: "save" }))
  await waitFor(() => expect(onSubmit).toHaveBeenCalled())

  return onSubmit.mock.calls[0][0].budget.limit
}

afterEach(() => {
  cleanup()
  onSubmit.mockReset()
  vi.unstubAllGlobals()
})

describe("CreateCampaignFormFields", () => {
  it("should keep the decimals of a typed spend limit", async () => {
    const input = await renderSpendForm()

    await userEvent.type(input, "99.50")

    expect(input.value).toBe("99.50")
    expect(await save()).toBe(99.5)
  })

  it("should allow saving after the spend limit is cleared", async () => {
    const input = await renderSpendForm()

    await userEvent.type(input, "50")
    await userEvent.clear(input)

    expect(await save()).toBeNull()
  })
})
