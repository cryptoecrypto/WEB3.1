# CRYPY Colmeia — RGBPW timing contract

Status: approved specification; runtime implementation and browser verification remain separate acceptance items.

## Canonical sequence

The five existing independent groups run in this order:

1. RED (R)
2. GREEN (G)
3. BLUE (B)
4. PURPLE (P)
5. WHITE (W)

Only one group may perform interactions during its own time window. The other four remain preserved and visible but inactive for interaction. The coordinator does not constitute a sixth group.

## Timing

- Window per group: **37.8 seconds**
- Number of groups: **5**
- Complete cycle: **189 seconds**
- No extra pause is added to the cycle.
- Sequence: R → G → B → P → W → repeat.

## Preservation requirements

- Keep all five groups, their existing swarms, canvases, motors, assets, and identities independent and in their current locations.
- Coordination changes scheduling only; it must not merge, recreate, relocate, or replace any swarm.
- Do not infer real agent processes from logical slots or visual particles.
- QUANTUM events must follow the same exclusive-group authorization and must not bypass the scheduler.

## Implementation acceptance criteria

- Runtime constants and displayed status agree with 37.8 s / 189 s.
- A deterministic timer test verifies all five windows and the full cycle.
- At every point, exactly one group is interaction-authorized.
- Transition tests verify no overlap, skipped group, accumulated extra pause, or duplicate timer.
- Browser tests cover desktop and Android/touch.
- CI, review, merge, and deployment are recorded separately.

## Supersedes

This timing contract supersedes the earlier 13-second-per-group / 65-second-cycle documentation recorded in PR #271. PR #271 remains historical evidence of the earlier specification and must not be treated as the current runtime behavior.
