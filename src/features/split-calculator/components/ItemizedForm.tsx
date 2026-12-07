import React, { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ConciergeBell,
  Landmark,
  Plus,
  PlusCircle,
  Receipt,
  Tag,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { NominalInput } from '../../../shared/components/NominalInput';
import {
  BillItem,
  CustomComponent,
  Member,
  ReceiptComponents,
  SplitCalculationResult,
} from '../../../shared/types/bill.types';
import {
  formatRupiah,
  formatSharePercent,
  formatSignedRupiah,
  getMemberInitials,
} from '../../../shared/utils/formatCurrency';
import { ComponentCard } from './ComponentCard';

interface ItemizedFormProps {
  members: Member[];
  items: BillItem[];
  components: ReceiptComponents;
  calculation: SplitCalculationResult;
  showValidation: boolean;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
  onUpdateComponents: (updater: (prev: ReceiptComponents) => ReceiptComponents) => void;
}

export const ItemizedForm: React.FC<ItemizedFormProps> = ({
  members,
  items,
  components,
  calculation,
  showValidation,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
  onUpdateComponents,
}) => {
  const { t } = useLanguage();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const hasAnySubEnabled =
    components.tax.enabled ||
    components.serviceFee.enabled ||
    components.globalDiscount.enabled ||
    components.deliveryFee.enabled ||
    components.customComponents.some((c) => c.enabled);

  const isExtraOpen = components.extraComponentsEnabled ?? hasAnySubEnabled;

  const toggleMemberAssignment = (item: BillItem, memberId: string) => {
    const exists = item.assignedMemberIds.includes(memberId);
    const nextAssigned = exists
      ? item.assignedMemberIds.filter((id) => id !== memberId)
      : [...item.assignedMemberIds, memberId];
    onUpdateItem(item.id, { assignedMemberIds: nextAssigned });
  };

  const toggleAllMembers = (item: BillItem) => {
    const allIds = members.map((m) => m.id);
    const allSelected =
      allIds.length > 0 && allIds.every((id) => item.assignedMemberIds.includes(id));
    onUpdateItem(item.id, { assignedMemberIds: allSelected ? [] : allIds });
  };

  const handleAddCustomComponent = () => {
    const newComp: CustomComponent = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: '',
      enabled: true,
      amount: 0,
    };
    onUpdateComponents((prev) => ({
      ...prev,
      customComponents: [...prev.customComponents, newComp],
    }));
  };

  const handleUpdateCustomComponent = (id: string, patch: Partial<CustomComponent>) => {
    onUpdateComponents((prev) => ({
      ...prev,
      customComponents: prev.customComponents.map((comp) =>
        comp.id === id ? { ...comp, ...patch } : comp
      ),
    }));
  };

  const handleRemoveCustomComponent = (id: string) => {
    onUpdateComponents((prev) => ({
      ...prev,
      customComponents: prev.customComponents.filter((comp) => comp.id !== id),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Ordered Items Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-bold tracking-tight text-zinc-900">
            {t.splitCalculator.orderedItemsTitle}
          </h2>
          <div className="text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 block">
              {t.splitCalculator.itemsSubtotalLabel}
            </span>
            <span className="text-sm font-bold text-zinc-900 tabular-nums">
              {formatRupiah(calculation.itemsSubtotal)}
            </span>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl p-5 border border-dashed border-zinc-300 text-center space-y-2">
            <div className="size-10 rounded-full bg-orange-50 text-orange-600 mx-auto flex items-center justify-center">
              <Receipt className="size-5" strokeWidth={1.75} />
            </div>
            <p className="text-[15px] font-semibold text-zinc-900">
              {t.splitCalculator.emptyItemsTitle}
            </p>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-[280px] mx-auto">
              {t.splitCalculator.emptyItemsDesc}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {items.map((item, idx) => {
                const netPrice = Math.max(0, item.price - item.discount);
                const assignedCount = item.assignedMemberIds.filter((id) =>
                  members.some((m) => m.id === id)
                ).length;
                const allSelected =
                  members.length > 0 &&
                  members.every((m) => item.assignedMemberIds.includes(m.id));
                const perPersonShare = assignedCount > 0 ? netPrice / assignedCount : 0;

                const nameError = showValidation && !item.name.trim();
                const priceError = showValidation && item.price <= 0;
                const assignError = showValidation && assignedCount === 0;

                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className={`bg-white rounded-2xl p-5 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5 ${
                      nameError || priceError || assignError
                        ? 'border-red-300'
                        : 'border-zinc-200/80'
                    }`}
                  >
                  {/* Item Card Top Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Chip
                        label={t.splitCalculator.itemNumberLabel(idx + 1)}
                        size="small"
                        sx={{
                          backgroundColor: '#FFF3EB',
                          color: '#C2410C',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                        }}
                      />
                      {item.price > 0 && item.discount > 0 && (
                        <span className="text-xs font-semibold text-zinc-600 tabular-nums truncate">
                          {t.splitCalculator.netPriceLabel}: {formatRupiah(netPrice)}
                        </span>
                      )}
                    </div>
                    <IconButton
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`${t.common.delete} ${item.name || t.splitCalculator.itemNumberLabel(idx + 1)}`}
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        color: '#A1A1AA',
                        '&:hover': { color: '#DC2626', backgroundColor: '#FEF2F2' },
                      }}
                    >
                      <Trash2 className="size-4" strokeWidth={1.75} />
                    </IconButton>
                  </div>

                  {/* Item Name Input (MUI TextField) */}
                  <TextField
                    fullWidth
                    size="small"
                    value={item.name}
                    onChange={(e) => onUpdateItem(item.id, { name: e.target.value })}
                    placeholder={t.splitCalculator.itemNamePlaceholder}
                    error={nameError}
                    slotProps={{
                      htmlInput: {
                        maxLength: 70,
                        'aria-label': t.splitCalculator.itemNamePlaceholder,
                      },
                    }}
                  />

                  {/* Price & Specific Item Discount */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label
                        htmlFor={`item-price-${item.id}`}
                        className="text-xs font-medium text-zinc-600 block"
                      >
                        {t.splitCalculator.itemPriceLabel}
                      </label>
                      <NominalInput
                        id={`item-price-${item.id}`}
                        value={item.price}
                        onChange={(price) => onUpdateItem(item.id, { price })}
                        ariaLabel={t.splitCalculator.itemPriceLabel}
                        hasError={priceError}
                        compact
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor={`item-discount-${item.id}`}
                        className="text-xs font-medium text-zinc-600 flex items-center gap-1"
                      >
                        <Tag className="size-3 text-orange-500" strokeWidth={2} />
                        <span>{t.splitCalculator.itemDiscountLabel}</span>
                      </label>
                      <NominalInput
                        id={`item-discount-${item.id}`}
                        value={item.discount}
                        onChange={(discount) => onUpdateItem(item.id, { discount })}
                        ariaLabel={t.splitCalculator.itemDiscountLabel}
                        compact
                      />
                    </div>
                  </div>

                  {item.discount > item.price && item.price > 0 && (
                    <p className="text-xs text-amber-600 flex items-center gap-1.5 font-medium">
                      <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                      <span>{t.splitCalculator.discountExceedsPrice}</span>
                    </p>
                  )}

                  {/* Multi-Member Assignment */}
                  <div className="pt-2.5 border-t border-zinc-100 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-700">
                        {t.splitCalculator.assignMembersLabel}
                      </span>
                      {assignedCount > 0 && netPrice > 0 && (
                        <span className="text-xs font-semibold text-orange-600 tabular-nums">
                          {t.splitCalculator.sharedPerPerson(formatRupiah(perPersonShare))}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {/* Select All Chip */}
                      <button
                        type="button"
                        onClick={() => toggleAllMembers(item)}
                        aria-pressed={allSelected}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                          allSelected
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-zinc-100 text-zinc-700 border-transparent hover:bg-zinc-200/80'
                        }`}
                      >
                        <Users className="size-3.5" strokeWidth={2} />
                        <span>{t.splitCalculator.selectAll}</span>
                      </button>

                      {/* Individual Member Chips */}
                      {members.map((member) => {
                        const selected = item.assignedMemberIds.includes(member.id);
                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => toggleMemberAssignment(item, member.id)}
                            aria-pressed={selected}
                            className={`min-h-[44px] pl-2 pr-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                              selected
                                ? 'bg-orange-600 text-white border-orange-600'
                                : 'bg-zinc-100 text-zinc-700 border-transparent hover:bg-zinc-200/80'
                            }`}
                          >
                            <span
                              className={`size-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                selected
                                  ? 'bg-white/20 text-white'
                                  : 'bg-white text-orange-700 border border-orange-100'
                              }`}
                            >
                              {selected ? (
                                <Check className="size-3" strokeWidth={2.5} />
                              ) : (
                                getMemberInitials(member.name)
                              )}
                            </span>
                            <span className="max-w-[110px] truncate">{member.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {assignError && (
                      <p
                        role="alert"
                        className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
                      >
                        <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                        <span>{t.splitCalculator.unassignedWarning}</span>
                      </p>
                    )}
                  </div>
                </motion.article>
              );
            })}
            </AnimatePresence>
          </div>
        )}

        <button
          type="button"
          onClick={onAddItem}
          className="w-full min-h-[44px] py-2.5 rounded-xl border border-dashed border-orange-300 bg-orange-50/40 text-orange-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-orange-50 transition-colors cursor-pointer"
        >
          <Plus className="size-4" strokeWidth={2.25} />
          <span>{t.splitCalculator.addItemButton}</span>
        </button>
      </section>

      {/* Collapsible Master Komponen Tambahan Accordion (Disabled when collapsed, Active when expanded) */}
      <Accordion
        expanded={isExtraOpen}
        onChange={(_, expanded) =>
          onUpdateComponents((prev) => ({
            ...prev,
            extraComponentsEnabled: expanded,
          }))
        }
      >
        <AccordionSummary
          expandIcon={<ChevronDown className="size-4 text-zinc-500" strokeWidth={2} />}
          aria-controls="extra-components-panel"
          id="extra-components-header"
        >
          <div className="flex items-center justify-between gap-2.5 w-full pr-1.5 min-w-0">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className={`size-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isExtraOpen
                    ? 'bg-orange-50 text-orange-600'
                    : 'bg-zinc-100 text-zinc-500'
                }`}
              >
                <PlusCircle className="size-4.5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-zinc-900 truncate">
                  {t.splitCalculator.receiptComponentsTitle}
                </h2>
                <p className="text-xs text-zinc-500 truncate mt-0.5">
                  {isExtraOpen
                    ? t.splitCalculator.extraComponentsEnabledHint
                    : t.splitCalculator.extraComponentsDisabledHint}
                </p>
              </div>
            </div>

            <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={isExtraOpen}
                onChange={(_, checked) =>
                  onUpdateComponents((prev) => ({
                    ...prev,
                    extraComponentsEnabled: checked,
                  }))
                }
                slotProps={{
                  input: { 'aria-label': t.splitCalculator.receiptComponentsTitle },
                }}
              />
            </div>
          </div>
        </AccordionSummary>

        <AccordionDetails
          id="extra-components-panel"
          sx={{ backgroundColor: '#FAF8F6' }}
        >
          <div className="space-y-3">
            {/* Tax */}
            <ComponentCard
              icon={<Landmark className="size-5" strokeWidth={1.75} />}
              title={t.splitCalculator.taxTitle}
              description={t.splitCalculator.taxDesc}
              enabled={components.tax.enabled}
              amount={components.tax.amount}
              inputId="component-tax-input"
              onToggle={(enabled) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  tax: { ...prev.tax, enabled },
                }))
              }
              onAmountChange={(amount) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  tax: { ...prev.tax, amount },
                }))
              }
            />

            {/* Service Fee */}
            <ComponentCard
              icon={<ConciergeBell className="size-5" strokeWidth={1.75} />}
              title={t.splitCalculator.serviceTitle}
              description={t.splitCalculator.serviceDesc}
              enabled={components.serviceFee.enabled}
              amount={components.serviceFee.amount}
              inputId="component-service-input"
              onToggle={(enabled) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  serviceFee: { ...prev.serviceFee, enabled },
                }))
              }
              onAmountChange={(amount) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  serviceFee: { ...prev.serviceFee, amount },
                }))
              }
            />

            {/* Global Discount */}
            <ComponentCard
              icon={<Tag className="size-5" strokeWidth={1.75} />}
              title={t.splitCalculator.globalDiscountTitle}
              description={t.splitCalculator.globalDiscountDesc}
              enabled={components.globalDiscount.enabled}
              amount={components.globalDiscount.amount}
              inputId="component-discount-input"
              onToggle={(enabled) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  globalDiscount: { ...prev.globalDiscount, enabled },
                }))
              }
              onAmountChange={(amount) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  globalDiscount: { ...prev.globalDiscount, amount },
                }))
              }
            />

            {/* Delivery Fee */}
            <ComponentCard
              icon={<Truck className="size-5" strokeWidth={1.75} />}
              title={t.splitCalculator.deliveryFeeLabel}
              description={t.splitCalculator.deliveryFeeDesc}
              enabled={components.deliveryFee.enabled}
              amount={components.deliveryFee.amount}
              inputId="component-delivery-input"
              onToggle={(enabled) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  deliveryFee: { ...prev.deliveryFee, enabled },
                }))
              }
              onAmountChange={(amount) =>
                onUpdateComponents((prev) => ({
                  ...prev,
                  deliveryFee: { ...prev.deliveryFee, amount },
                }))
              }
            />

            {/* Other Fees */}
            <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                  <PlusCircle className="size-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-semibold text-zinc-900">
                    {t.splitCalculator.additionalTitle}
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
                    {t.splitCalculator.additionalDesc}
                  </p>
                </div>
              </div>

              {/* Custom Components List */}
              <AnimatePresence initial={false}>
                {components.customComponents.map((comp) => (
                  <motion.div
                    key={comp.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 pt-3 px-0.5 pb-1 border-t border-zinc-100 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <TextField
                          fullWidth
                          size="small"
                          value={comp.label}
                          onChange={(e) =>
                            handleUpdateCustomComponent(comp.id, { label: e.target.value })
                          }
                          placeholder={t.splitCalculator.customComponentPlaceholder}
                          slotProps={{
                            htmlInput: {
                              maxLength: 50,
                              'aria-label': t.splitCalculator.customComponentPlaceholder,
                            },
                          }}
                        />
                        <div className="min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0">
                          <Switch
                            checked={comp.enabled}
                            onChange={(_, enabled) =>
                              handleUpdateCustomComponent(comp.id, { enabled })
                            }
                            slotProps={{
                              input: {
                                'aria-label': comp.label || t.splitCalculator.customComponentPlaceholder,
                              },
                            }}
                          />
                        </div>
                        <IconButton
                          onClick={() => handleRemoveCustomComponent(comp.id)}
                          aria-label={t.common.delete}
                          sx={{
                            width: 40,
                            height: 40,
                            flexShrink: 0,
                            borderRadius: '12px',
                            color: '#A1A1AA',
                            '&:hover': { color: '#DC2626', backgroundColor: '#FEF2F2' },
                          }}
                        >
                          <X className="size-4" strokeWidth={2} />
                        </IconButton>
                      </div>

                      <AnimatePresence initial={false}>
                        {comp.enabled && (
                          <motion.div
                            key={`custom-input-${comp.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="p-1">
                              <NominalInput
                                id={`component-custom-${comp.id}`}
                                value={comp.amount}
                                onChange={(amount) =>
                                  handleUpdateCustomComponent(comp.id, { amount })
                                }
                                ariaLabel={
                                  comp.label || t.splitCalculator.customComponentPlaceholder
                                }
                                compact
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Dashed Add Custom Component Button */}
              <button
                type="button"
                onClick={handleAddCustomComponent}
                className="w-full min-h-[44px] py-2.5 mt-3 rounded-xl border border-dashed border-orange-300 bg-orange-50/40 text-orange-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-orange-50 transition-colors cursor-pointer"
              >
                <Plus className="size-4" strokeWidth={2.25} />
                <span>{t.splitCalculator.addCustomButton}</span>
              </button>
            </div>
          </div>
        </AccordionDetails>
      </Accordion>

      {/* Collapsible Live Per-Member Preview with Full Details */}
      <Accordion
        expanded={isPreviewOpen}
        onChange={(_, expanded) => setIsPreviewOpen(expanded)}
      >
        <AccordionSummary
          expandIcon={<ChevronDown className="size-4 text-zinc-500" strokeWidth={2} />}
          aria-controls="itemized-preview-panel"
          id="itemized-preview-header"
        >
          <div className="flex items-center justify-between gap-2.5 w-full pr-1.5 min-w-0">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="size-9 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Users className="size-4.5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-zinc-900 truncate">
                  {t.splitCalculator.livePreviewTitle}
                </h2>
                <p className="text-xs text-zinc-500 truncate mt-0.5">
                  {t.splitCalculator.previewCollapsedHint}
                </p>
              </div>
            </div>
            <span className="text-sm font-bold text-zinc-900 tabular-nums shrink-0">
              {formatRupiah(calculation.grandTotal)}
            </span>
          </div>
        </AccordionSummary>

        <AccordionDetails
          id="itemized-preview-panel"
          sx={{ backgroundColor: '#FAF8F6' }}
        >
          <ul className="space-y-2.5">
            {calculation.memberBreakdowns.map((member) => (
              <li
                key={member.memberId}
                className="bg-white rounded-2xl p-3.5 border border-zinc-200/80"
              >
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0 select-none">
                    {member.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-zinc-900 truncate">
                      {member.memberName}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {member.itemShares.length > 0
                        ? t.summary.itemizedMeta(
                            member.itemShares.length,
                            formatSharePercent(member.weight)
                          )
                        : t.summary.noAssignedItems}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[15px] font-bold text-zinc-900 tabular-nums">
                      {formatRupiah(member.finalTotal)}
                    </p>
                    {member.globalDiscountShare > 0 && (
                      <p className="text-[11px] font-medium text-green-600 tabular-nums">
                        {formatSignedRupiah(-member.globalDiscountShare)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Detailed Breakdown Rows */}
                <div className="border-t border-zinc-100 mt-2.5 pt-2 space-y-1 text-xs">
                  {member.itemShares.length === 0 ? (
                    <p className="text-zinc-400 italic">{t.summary.noAssignedItems}</p>
                  ) : (
                    member.itemShares.map((item) => (
                      <div
                        key={item.itemId}
                        className="flex items-start justify-between gap-2 text-zinc-700"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-zinc-800">{item.itemName}</span>
                          {item.sharedCount > 1 && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500 text-[10px] font-semibold">
                              {t.summary.sharedTag(item.sharedCount)}
                            </span>
                          )}
                          {item.itemDiscount > 0 && (
                            <span className="block text-[11px] text-green-600 tabular-nums">
                              {t.summary.itemDiscountNote(formatRupiah(item.itemDiscount))}
                            </span>
                          )}
                        </div>
                        <span className="font-medium text-zinc-800 tabular-nums shrink-0">
                          {formatRupiah(item.shareAmount)}
                        </span>
                      </div>
                    ))
                  )}

                  {(member.globalDiscountShare > 0 ||
                    member.taxShare > 0 ||
                    member.serviceFeeShare > 0 ||
                    member.additionalFeeShare > 0) && (
                    <div className="pt-1.5 mt-1.5 border-t border-dashed border-zinc-100 space-y-1">
                      {member.globalDiscountShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-green-600">
                          <span>{t.summary.globalDiscountLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(-member.globalDiscountShare)}
                          </span>
                        </div>
                      )}
                      {member.taxShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-zinc-600">
                          <span>{t.summary.taxLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(member.taxShare)}
                          </span>
                        </div>
                      )}
                      {member.serviceFeeShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-zinc-600">
                          <span>{t.summary.serviceFeeLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(member.serviceFeeShare)}
                          </span>
                        </div>
                      )}
                      {member.deliveryFeeShare > 0 && (
                        <div className="flex items-center justify-between gap-2 text-zinc-600">
                          <span>{t.summary.deliveryFeeLine}</span>
                          <span className="font-medium tabular-nums">
                            {formatSignedRupiah(member.deliveryFeeShare)}
                          </span>
                        </div>
                      )}
                      {member.customFeeShares.map(
                        (custom) =>
                          custom.amount > 0 && (
                            <div
                              key={custom.id}
                              className="flex items-center justify-between gap-2 text-zinc-600"
                            >
                              <span>{custom.label.trim() || t.summary.customFeeFallback}</span>
                              <span className="font-medium tabular-nums">
                                {formatSignedRupiah(custom.amount)}
                              </span>
                            </div>
                          )
                      )}
                    </div>
                  )}

                  {member.isClampedToZero && (
                    <p className="pt-1 text-[11px] font-medium text-amber-600">
                      {t.summary.clampedZeroNote}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </AccordionDetails>
      </Accordion>
    </div>
  );
};
