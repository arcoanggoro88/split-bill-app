import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { FloatingActionDock } from '../../../shared/components/FloatingActionDock';
import { BillState, Member } from '../../../shared/types/bill.types';
import { getMemberInitials } from '../../../shared/utils/formatCurrency';

interface MemberSelectStepProps {
  bill: BillState;
  onAddMember: (name: string) => void;
  onRenameMember: (id: string, name: string) => void;
  onRemoveMember: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export const MemberSelectStep: React.FC<MemberSelectStepProps> = ({
  bill,
  onAddMember,
  onRenameMember,
  onRemoveMember,
  onBack,
  onNext,
}) => {
  const { t } = useLanguage();
  const [newName, setNewName] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [continueError, setContinueError] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const isDuplicateName = (candidate: string, ignoreId?: string): boolean => {
    const normalized = candidate.trim().toLowerCase();
    return bill.members.some(
      (m) => m.id !== ignoreId && m.name.trim().toLowerCase() === normalized
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setInputError(t.memberSelect.errorNameRequired);
      return;
    }
    if (isDuplicateName(trimmed)) {
      setInputError(t.memberSelect.errorDuplicateName);
      return;
    }
    onAddMember(trimmed);
    setNewName('');
    setInputError(null);
    setContinueError(false);
  };

  const startEditing = (member: Member) => {
    setEditingId(member.id);
    setEditingName(member.name);
    setEditError(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName('');
    setEditError(null);
  };

  const commitEditing = (memberId: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setEditError(t.memberSelect.errorNameRequired);
      return;
    }
    if (isDuplicateName(trimmed, memberId)) {
      setEditError(t.memberSelect.errorDuplicateName);
      return;
    }
    onRenameMember(memberId, trimmed);
    cancelEditing();
  };

  const handleContinue = () => {
    if (bill.members.length < 2) {
      setContinueError(true);
      return;
    }
    setContinueError(false);
    onNext();
  };

  const hasEnoughMembers = bill.members.length >= 2;

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-4 pt-3.5 pb-24 space-y-3">
        {/* Readiness Status Strip */}
        <div
          className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-3 ${
            hasEnoughMembers
              ? 'bg-white border-zinc-200/80'
              : continueError
                ? 'bg-red-50 border-red-200'
                : 'bg-white border-zinc-200/80'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {hasEnoughMembers ? (
              <CheckCircle2 className="size-4 text-green-600 shrink-0" strokeWidth={2} />
            ) : (
              <AlertCircle
                className={`size-4 shrink-0 ${continueError ? 'text-red-600' : 'text-amber-600'}`}
                strokeWidth={2}
              />
            )}
            <span
              className={`text-xs font-medium ${
                hasEnoughMembers
                  ? 'text-zinc-700'
                  : continueError
                    ? 'text-red-700'
                    : 'text-zinc-700'
              }`}
            >
              {hasEnoughMembers
                ? t.memberSelect.readyToSplit(bill.members.length)
                : continueError
                  ? t.memberSelect.errorMinMembers
                  : t.memberSelect.minMembersWarning}
            </span>
          </div>
          <span className="text-xs font-semibold tabular-nums text-zinc-500 shrink-0">
            {bill.members.length}/2+
          </span>
        </div>

        {/* Add Member Card */}
        <section className="bg-white rounded-2xl p-3.5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Users className="size-4" strokeWidth={1.75} />
            </div>
            <h2 className="text-sm font-semibold text-zinc-900">
              {t.memberSelect.addCardTitle}
            </h2>
          </div>

          <form onSubmit={handleAdd} className="space-y-1.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (inputError) setInputError(null);
                }}
                placeholder={t.memberSelect.namePlaceholder}
                maxLength={40}
                aria-label={t.memberSelect.addCardTitle}
                className={`flex-1 h-10 rounded-xl px-3 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border transition-colors duration-150 focus:outline-none ${
                  inputError
                    ? 'bg-red-50/40 border-red-400 focus:ring-2 focus:ring-red-500/30 focus:bg-white'
                    : 'bg-zinc-100 border-transparent focus:bg-white focus:border-orange-300 focus:ring-2 focus:ring-orange-500/40'
                }`}
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-[0.98] text-white text-sm font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-all duration-150 cursor-pointer"
              >
                <Plus className="size-4" strokeWidth={2.25} />
                <span>{t.memberSelect.addButton}</span>
              </button>
            </div>
            {inputError && (
              <p
                role="alert"
                className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
              >
                <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                <span>{inputError}</span>
              </p>
            )}
          </form>
        </section>

        {/* Circle Members List */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold tracking-tight text-zinc-900">
              {t.memberSelect.circleListTitle}
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-zinc-200/70 text-zinc-700 text-xs font-semibold tabular-nums">
              {bill.members.length}
            </span>
          </div>

          {bill.members.length === 0 ? (
            <div className="bg-white rounded-2xl p-4 border border-dashed border-zinc-300 text-center space-y-1.5">
              <div className="size-9 rounded-full bg-orange-50 text-orange-600 mx-auto flex items-center justify-center">
                <Users className="size-4" strokeWidth={1.75} />
              </div>
              <p className="text-sm font-semibold text-zinc-900">
                {t.memberSelect.emptyTitle}
              </p>
              <p className="text-xs text-zinc-500 leading-relaxed max-w-[260px] mx-auto">
                {t.memberSelect.emptyDesc}
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {bill.members.map((member) => {
                  const isEditing = editingId === member.id;
                  const initials = getMemberInitials(isEditing ? editingName || member.name : member.name);

                  return (
                    <motion.li
                      key={member.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="bg-white rounded-2xl p-2.5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                    {isEditing ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <div className="size-10 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => {
                              setEditingName(e.target.value);
                              if (editError) setEditError(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                commitEditing(member.id);
                              } else if (e.key === 'Escape') {
                                cancelEditing();
                              }
                            }}
                            autoFocus
                            maxLength={40}
                            className="flex-1 h-11 rounded-xl px-3 bg-zinc-100 text-sm font-medium text-zinc-900 focus:bg-white focus:ring-2 focus:ring-orange-500/40 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => commitEditing(member.id)}
                            aria-label={t.common.save}
                            className="size-11 rounded-xl bg-orange-600 text-white hover:bg-orange-700 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                          >
                            <Check className="size-4" strokeWidth={2.25} />
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            aria-label={t.common.cancel}
                            className="size-11 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                          >
                            <X className="size-4" strokeWidth={2} />
                          </button>
                        </div>
                        {editError && (
                          <p role="alert" className="text-xs text-red-600 pl-12 font-medium">
                            {editError}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0 select-none">
                          {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[15px] font-semibold text-zinc-900 truncate">
                            {member.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditing(member)}
                            aria-label={t.memberSelect.editMemberAria(member.name)}
                            className="size-11 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Pencil className="size-4" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveMember(member.id)}
                            aria-label={t.memberSelect.deleteMemberAria(member.name)}
                            className="size-11 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 className="size-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </main>

      <FloatingActionDock
        onBack={onBack}
        backLabel={t.common.back}
        primaryLabel={t.memberSelect.ctaContinue}
        primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
        onPrimaryClick={handleContinue}
      />
    </div>
  );
};
