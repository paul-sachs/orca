import type { BotWorkspaceLiveCounts } from '../../../../shared/bots/bot-sidebar-workspaces'
import type { WorktreeStatus } from '../../../../shared/worktree/row-display/worktree-status-rollup'

/** A group's fold of its member rows, kept with the sidebar's other folds. */
export function botGroupFoldKey(groupEntryId: string): string {
  return `bot-group-members:${groupEntryId}`
}

/** What a folded group's strip shows: how many of its member bots need you, are working, or failed. */
export function countMemberStatuses(
  members: readonly ({ status: WorktreeStatus; attention: boolean } | undefined)[]
): BotWorkspaceLiveCounts {
  const counts: BotWorkspaceLiveCounts = { permission: 0, working: 0, failed: 0 }
  for (const member of members) {
    if (!member) {
      continue
    }
    if (member.attention) {
      counts.permission += 1
    } else if (member.status === 'working' || member.status === 'monitoring') {
      counts.working += 1
    } else if (member.status === 'failed') {
      counts.failed += 1
    }
  }
  return counts
}
