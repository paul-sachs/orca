import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'

/** The Bots section's options; `nestBotsInGroups` is optional so older clients' writes still parse. */
export const BotSidebarViewParams = lazyZodSchema(() =>
  z.object({
    sortBy: z.enum(['manual', 'smart', 'recent', 'name']),
    hidePausedBots: z.boolean(),
    hideSleepingWorkers: z.boolean(),
    nestBotsInGroups: z.boolean().optional()
  })
)
