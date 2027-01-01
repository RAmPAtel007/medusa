// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { TooltipProvider } from "@medusajs/ui"
import { MemoryRouter } from "react-router-dom"
import { afterEach, describe, expect, it, vi } from "vitest"

import hr from "../../../../../i18n/translations/hr.json"
import { ExtendedOrder } from "../../constants"
import { OrderGeneralSection } from "./order-general-section"

const mocks = vi.hoisted(() => ({ cancelOrder: vi.fn() }))

const translate = (key: string) =>
  key
    .split(".")
    .reduce<any>((translations, part) => translations?.[part], hr) ?? key

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: translate }),
}))

vi.mock("../../../../../hooks/api/orders", () => ({
  useCancelOrder: () => ({ mutateAsync: mocks.cancelOrder }),
}))

vi.mock("../../../../../hooks/use-date", () => ({
  useDate: () => ({ getFullDate: () => "" }),
}))

vi.mock("../../../../../hooks/use-resource-permissions", () => ({
  useOrderPermissions: () => ({ canUpdate: true }),
}))

const order = {
  id: "order_1",
  display_id: 1,
  status: "pending",
  payment_status: "captured",
  fulfillment_status: "not_fulfilled",
} as unknown as ExtendedOrder

const openCancelDialog = async () => {
  render(
    <MemoryRouter>
      <TooltipProvider>
        <OrderGeneralSection order={order} />
      </TooltipProvider>
    </MemoryRouter>
  )

  const buttons = screen.getAllByRole("button")
  fireEvent.keyDown(buttons[buttons.length - 1], { key: "Enter" })
  fireEvent.click(await screen.findByRole("menuitem", { name: "Otkaži" }))

  return await screen.findByRole("alertdialog")
}

describe("OrderGeneralSection in Croatian", () => {
  afterEach(() => {
    cleanup()
    mocks.cancelOrder.mockReset()
  })

  it("keeps the order when the dialog is closed with 'Odustani'", async () => {
    await openCancelDialog()

    expect(screen.queryByRole("button", { name: "Otkaži" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Odustani" }))

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(mocks.cancelOrder).not.toHaveBeenCalled()
  })

  it("cancels the order when the dialog is confirmed with 'Nastavi'", async () => {
    await openCancelDialog()

    fireEvent.click(screen.getByRole("button", { name: "Nastavi" }))

    await waitFor(() => expect(mocks.cancelOrder).toHaveBeenCalledTimes(1))
  })
})
