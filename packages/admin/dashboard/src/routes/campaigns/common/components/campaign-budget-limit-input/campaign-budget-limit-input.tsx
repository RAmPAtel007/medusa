import { CurrencyInput } from "@medusajs/ui"
import { ComponentPropsWithoutRef, forwardRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { getCurrencyInputLocale } from "../../../../../i18n/config"
import {
  getCurrencyDecimalDigits,
  getCurrencySymbol,
} from "../../../../../lib/data/currencies"

type CampaignBudgetLimitInputProps = Omit<
  ComponentPropsWithoutRef<typeof CurrencyInput>,
  "value" | "onChange" | "onValueChange" | "code" | "symbol"
> & {
  value?: number | null
  onChange: (value: number | null) => void
  currencyCode?: string | null
}

export const CampaignBudgetLimitInput = forwardRef<
  HTMLInputElement,
  CampaignBudgetLimitInputProps
>(({ value, onChange, currencyCode, ...props }, ref) => {
  const { i18n } = useTranslation()

  // The form holds a number, which can't represent text such as "99." while a
  // decimal is being typed, so the typed text is kept here.
  const [typedValue, setTypedValue] = useState<string>()

  const decimalDigits = currencyCode
    ? getCurrencyDecimalDigits(currencyCode)
    : undefined

  return (
    <CurrencyInput
      {...props}
      ref={ref}
      min={0}
      intlConfig={{ locale: getCurrencyInputLocale(i18n.language) }}
      code={currencyCode ?? ""}
      symbol={currencyCode ? getCurrencySymbol(currencyCode) : ""}
      decimalScale={decimalDigits}
      decimalsLimit={decimalDigits}
      value={typeof value === "number" ? (typedValue ?? value) : ""}
      onValueChange={(newValue, _name, values) => {
        setTypedValue(newValue)
        onChange(values?.float ?? null)
      }}
    />
  )
})
CampaignBudgetLimitInput.displayName = "CampaignBudgetLimitInput"
