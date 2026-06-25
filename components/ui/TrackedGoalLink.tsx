"use client";

import type { AnchorHTMLAttributes, PropsWithChildren } from "react";

import { reachMetrikaGoal, type MetrikaGoalId } from "../../lib/metrika";

type TrackedGoalLinkProps = PropsWithChildren<
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "onClick"> & {
    goalId: MetrikaGoalId;
    onClick?: AnchorHTMLAttributes<HTMLAnchorElement>["onClick"];
  }
>;

export default function TrackedGoalLink({
  goalId,
  onClick,
  children,
  ...props
}: TrackedGoalLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        reachMetrikaGoal(goalId);
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
