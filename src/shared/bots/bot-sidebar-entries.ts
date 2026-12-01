import type { BotGroup } from './bot-group-schema'
import { getBotHomes, type BotHomeOwner } from './bot-homes'

type BotHomeWorkspace = Parameters<typeof getBotHomes>[1][number]

/** One row of the Bots section, a bot's or a group's, with its loaded home. */
export type BotSidebarEntry<B, G, W> =
  | { kind: 'bot'; id: string; bot: B; home: W }
  | { kind: 'group'; id: string; group: G; home: W }

/** The Bots section's one list: bots and groups mixed in one saved order, as desktop and phone draw it. */
export function getBotSidebarEntries<
  B extends BotHomeOwner & { id: string },
  G extends BotHomeOwner & { id: string },
  W extends BotHomeWorkspace
>(bots: readonly B[], groups: readonly G[], workspaces: readonly W[]): BotSidebarEntry<B, G, W>[] {
  const owners = [
    ...bots.map((bot) => ({ ...bot, entry: { kind: 'bot' as const, bot } })),
    ...groups.map((group) => ({ ...group, entry: { kind: 'group' as const, group } }))
  ]
  return getBotHomes(owners, workspaces).map(({ bot: { entry }, home }) =>
    entry.kind === 'bot'
      ? { kind: 'bot', id: entry.bot.id, bot: entry.bot, home }
      : { kind: 'group', id: entry.group.id, group: entry.group, home }
  )
}

/** A group's members' bots, as loaded, in the room's member order. */
export function botGroupMemberBots<B extends { id: string }>(
  group: Pick<BotGroup, 'members'>,
  bots: readonly B[] | ReadonlyMap<string, B>
): B[] {
  return group.members.flatMap(
    (member) =>
      ('get' in bots ? bots.get(member.botId) : bots.find((bot) => bot.id === member.botId)) ?? []
  )
}

/** A group row's second line: the room's newest post, else who is in it, as a new bot's row says hello. */
export function botGroupRowLine(
  group: Pick<BotGroup, 'latest'>,
  members: readonly { name: string }[],
  ownerName: string
): { text: string; at: number | null } {
  return group.latest
    ? { text: `${group.latest.authorName ?? ownerName}: ${group.latest.text}`, at: group.latest.at }
    : { text: members.map((bot) => bot.name).join(', '), at: null }
}

type NestableBot = { id: string; hostId?: string | null }
type NestableGroup = { id: string; hostId?: string | null; members: readonly { botId: string }[] }

/** A row of the Bots section with bots nested under their groups: a group with its member rows,
 *  or a bot under the group it follows (`groupId`), or an ungrouped bot (null). */
export type NestedBotSidebarRow<B, G, W> =
  | (Extract<BotSidebarEntry<B, G, W>, { kind: 'group' }> & {
      members: Extract<BotSidebarEntry<B, G, W>, { kind: 'bot' }>[]
    })
  | (Extract<BotSidebarEntry<B, G, W>, { kind: 'bot' }> & { groupId: string | null })

/** Each group, then its member bots unless it is folded, then the bots in no group; all in the
 *  arranged order. A bot in two groups lists under both, and its first listing keeps its own id. */
export function nestBotSidebarEntries<B extends NestableBot, G extends NestableGroup, W>(
  entries: readonly BotSidebarEntry<B, G, W>[],
  isFolded: (groupEntryId: string) => boolean
): NestedBotSidebarRow<B, G, W>[] {
  const bots = entries.filter((entry) => entry.kind === 'bot')
  const grouped = new Set<string>()
  const listed = new Set<string>()
  const rows: NestedBotSidebarRow<B, G, W>[] = []
  for (const entry of entries) {
    if (entry.kind !== 'group') {
      continue
    }
    const memberIds = new Set(entry.group.members.map((member) => member.botId))
    // A room's members are on its own host; members on other computers are not rows here.
    const members = bots.filter(
      ({ bot }) => memberIds.has(bot.id) && (bot.hostId ?? null) === (entry.group.hostId ?? null)
    )
    rows.push({ ...entry, members })
    for (const member of members) {
      grouped.add(member.id)
      if (isFolded(entry.id)) {
        continue
      }
      rows.push({
        ...member,
        id: listed.has(member.id) ? `${entry.id}/${member.id}` : member.id,
        groupId: entry.id
      })
      listed.add(member.id)
    }
  }
  for (const bot of bots) {
    if (!grouped.has(bot.id)) {
      rows.push({ ...bot, groupId: null })
    }
  }
  return rows
}

/** The same rows unnested: no group lists members and no bot sits under one. */
export function flatBotSidebarRows<B, G, W>(
  entries: readonly BotSidebarEntry<B, G, W>[]
): NestedBotSidebarRow<B, G, W>[] {
  return entries.map((entry) =>
    entry.kind === 'group' ? { ...entry, members: [] } : { ...entry, groupId: null }
  )
}
