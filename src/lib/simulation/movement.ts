import type { Agent } from '#/lib/simulation/types'

/**
 * Move agent one step. Direct translation of manhattan_stress_abm_v2.nlogo's
 * `move-main` procedure — 16 phases (V1 phases 1-7, a teleport at phase 8
 * since V1 and V2 are two separate recorded walks, then V2 phases 9-16).
 *
 * NetLogo's `move-main` runs all phase checks as sequential `if` blocks in
 * one `go` tick, so a phase transition with no movement (or the teleport)
 * falls through into the next phase's check within that same tick. The loop
 * below replicates that cascade instead of spending an extra tick per phase
 * boundary. Returns true if the simulation should continue, false once complete.
 */
export function moveAgent(agent: Agent): boolean {
  for (let guard = 0; guard < 20; guard++) {
    switch (agent.phase) {
      case 1: // V1 E on W 3rd — (1,0) → (17,0)
        if (agent.x < 17) { agent.heading = 90; agent.x += 1; return true }
        agent.phase = 2
        continue
      case 2: // V1 N on Lafayette — (17,0) → (17,16)
        if (agent.y < 16) { agent.heading = 0; agent.y += 1; return true }
        agent.phase = 3
        continue
      case 3: // V1 E cross Lafayette — (17,16) → (21,16)
        if (agent.x < 21) { agent.heading = 90; agent.x += 1; return true }
        agent.phase = 4
        continue
      case 4: // V1 N short — (21,16) → (21,18)
        if (agent.y < 18) { agent.heading = 0; agent.y += 1; return true }
        agent.phase = 5
        continue
      case 5: // V1 W on E 8th/9th — (21,18) → (5,18)
        if (agent.x > 5) { agent.heading = 270; agent.x -= 1; return true }
        agent.phase = 6
        continue
      case 6: // V1 S on Greene — (5,18) → (5,5)
        if (agent.y > 5) { agent.heading = 180; agent.y -= 1; return true }
        agent.phase = 7
        continue
      case 7: // V1 W on W 4th — (5,5) → (1,5)
        if (agent.x > 1) { agent.heading = 270; agent.x -= 1; return true }
        agent.phase = 8
        continue
      case 8: // Teleport: V1 end → V2 start (-3,7) — two separate recorded walks
        agent.x = -3
        agent.y = 7
        agent.phase = 9
        continue
      case 9: // V2 N through WSP — (-3,7) → (-3,12)
        if (agent.y < 12) { agent.heading = 0; agent.y += 1; return true }
        agent.phase = 10
        continue
      case 10: // V2 E short jog — (-3,12) → (-1,12)
        if (agent.x < -1) { agent.heading = 90; agent.x += 1; return true }
        agent.phase = 11
        continue
      case 11: // V2 N Washington Mews — (-1,12) → (-1,15)
        if (agent.y < 15) { agent.heading = 0; agent.y += 1; return true }
        agent.phase = 12
        continue
      case 12: // V2 W short — (-1,15) → (-7,15)
        if (agent.x > -7) { agent.heading = 270; agent.x -= 1; return true }
        agent.phase = 13
        continue
      case 13: // V2 N on 5th Ave — (-7,15) → (-7,23)
        if (agent.y < 23) { agent.heading = 0; agent.y += 1; return true }
        agent.phase = 14
        continue
      case 14: // V2 W to 6th Ave — (-7,23) → (-22,23)
        if (agent.x > -22) { agent.heading = 270; agent.x -= 1; return true }
        agent.phase = 15
        continue
      case 15: // V2 S on 6th Ave — (-22,23) → (-22,7)
        if (agent.y > 7) { agent.heading = 180; agent.y -= 1; return true }
        agent.phase = 16
        continue
      case 16: // V2 E back to start — (-22,7) → (-3,7)
        if (agent.x < -3) { agent.heading = 90; agent.x += 1; return true }
        return false
      default:
        return false
    }
  }
  return false
}
