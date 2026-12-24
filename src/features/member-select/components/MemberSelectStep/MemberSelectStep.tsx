"use client";

import React, { useCallback, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Users } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  EmptyStateCard,
  FloatingActionDock,
  InlineBackButton,
} from "@/shared/components";
import { Member } from "@/shared/types/bill.types";
import { MIN_MEMBERS } from "../../constants/memberLimits";
import { validateMemberName } from "../../utils/memberValidation";
import { AddMemberFormCard, MemberListItem } from "./components";

interface MemberSelectStepProps {
  members: Member[];
  onAddMember: (name: string) => void;
  onRenameMember: (id: string, name: string) => void;
  onRemoveMember: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export const MemberSelectStep: React.FC<MemberSelectStepProps> = React.memo(
  ({
    members,
    onAddMember,
    onRenameMember,
    onRemoveMember,
    onBack,
    onNext,
  }) => {
    const { t } = useLanguage();
    const [newName, setNewName] = useState("");
    const [inputError, setInputError] = useState<string | null>(null);
    const [continueError, setContinueError] = useState(false);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState("");
    const [editError, setEditError] = useState<string | null>(null);

    const handleNewNameChange = useCallback(
      (value: string) => {
        setNewName(value);
        if (inputError) setInputError(null);
      },
      [inputError],
    );

    const handleAdd = useCallback(
      (e: React.FormEvent) => {
        e.preventDefault();
        const { trimmed, error } = validateMemberName(newName, members);
        if (error === "REQUIRED") {
          setInputError(t.memberSelect.errorNameRequired);
          return;
        }
        if (error === "DUPLICATE") {
          setInputError(t.memberSelect.errorDuplicateName);
          return;
        }
        onAddMember(trimmed);
        setNewName("");
        setInputError(null);
        setContinueError(false);
      },
      [members, newName, onAddMember, t],
    );

    const startEditing = useCallback((member: Member) => {
      setEditingId(member.id);
      setEditingName(member.name);
      setEditError(null);
    }, []);

    const cancelEditing = useCallback(() => {
      setEditingId(null);
      setEditingName("");
      setEditError(null);
    }, []);

    const handleEditingNameChange = useCallback(
      (value: string) => {
        setEditingName(value);
        if (editError) setEditError(null);
      },
      [editError],
    );

    const commitEditing = useCallback(
      (memberId: string) => {
        const { trimmed, error } = validateMemberName(
          editingName,
          members,
          memberId,
        );
        if (error === "REQUIRED") {
          setEditError(t.memberSelect.errorNameRequired);
          return;
        }
        if (error === "DUPLICATE") {
          setEditError(t.memberSelect.errorDuplicateName);
          return;
        }
        onRenameMember(memberId, trimmed);
        cancelEditing();
      },
      [cancelEditing, editingName, members, onRenameMember, t],
    );

    const handleContinue = useCallback(() => {
      if (members.length < MIN_MEMBERS) {
        setContinueError(true);
        return;
      }
      setContinueError(false);
      onNext();
    }, [members.length, onNext]);

    const hasEnoughMembers = members.length >= MIN_MEMBERS;

    return (
      <div className="flex-1 flex flex-col">
        <main className="flex-1 px-4 pt-2 pb-32 space-y-3">
          <InlineBackButton label={t.common.home} onClick={onBack} />

          {/* Readiness Status Strip */}
          <div
            className={`rounded-2xl px-3.5 py-2.5 border flex items-center gap-2 ${
              hasEnoughMembers
                ? "bg-white border-zinc-200/80"
                : continueError
                  ? "bg-red-50 border-red-200"
                  : "bg-white border-zinc-200/80"
            }`}
          >
            {hasEnoughMembers ? (
              <CheckCircle2
                className="size-4 text-green-600 shrink-0"
                strokeWidth={2}
              />
            ) : (
              <AlertCircle
                className={`size-4 shrink-0 ${
                  continueError ? "text-red-600" : "text-amber-600"
                }`}
                strokeWidth={2}
              />
            )}
            <span
              className={`text-xs font-medium ${
                hasEnoughMembers
                  ? "text-zinc-700"
                  : continueError
                    ? "text-red-700"
                    : "text-zinc-700"
              }`}
            >
              {hasEnoughMembers
                ? t.memberSelect.readyToSplit(members.length)
                : continueError
                  ? t.memberSelect.errorMinMembers
                  : t.memberSelect.minMembersWarning}
            </span>
          </div>

          <AddMemberFormCard
            name={newName}
            inputError={inputError}
            onNameChange={handleNewNameChange}
            onSubmit={handleAdd}
          />

          <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-bold tracking-tight text-zinc-900">
                {t.memberSelect.circleListTitle}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-zinc-200/70 text-zinc-700 text-xs font-semibold tabular-nums">
                {members.length}
              </span>
            </div>

            {members.length === 0 ? (
              <EmptyStateCard
                icon={<Users className="size-4" strokeWidth={1.75} />}
                title={t.memberSelect.emptyTitle}
                description={t.memberSelect.emptyDesc}
              />
            ) : (
              <ul className="space-y-2">
                {members.map((member) => (
                  <MemberListItem
                    key={member.id}
                    member={member}
                    isEditing={editingId === member.id}
                    editingName={editingName}
                    editError={editError}
                    onEditingNameChange={handleEditingNameChange}
                    onStartEdit={startEditing}
                    onCommitEdit={commitEditing}
                    onCancelEdit={cancelEditing}
                    onRemove={onRemoveMember}
                  />
                ))}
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
  },
);

MemberSelectStep.displayName = "MemberSelectStep";
