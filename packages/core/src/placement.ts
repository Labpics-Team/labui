/** Physical side of an anchored surface; alignment follows the writing direction. */
type PlacementSide = 'top' | 'right' | 'bottom' | 'left';

/** Public positioning axis shared by menus, pickers, popovers and tooltips.
 * The renderer checks compatibility when it passes the value to its positioner;
 * consumers do not depend on that positioner's machine or declaration graph.
 */
export type LabPlacement = PlacementSide | `${PlacementSide}-${'start' | 'end'}`;
