// Pointer users keep walking right after choosing from a HUD picker, so it gives
// its focus back. Someone stepping through it with the arrow keys keeps their
// place: a closed select reports a change on every step.
export function releaseFocus(control){
  if(control?.matches?.(':focus-visible'))return;
  control?.blur?.();
}
