# Architectural glass

`architectural-glass.mjs` gives every window, shop front, train and booth one response: a dim interior or the real geometry behind the pane, a slight tint, and a mirror whose strength follows the viewing angle (Fresnel). It adds no texture, probe, render target, transmission pass or draw call.

## What is real and what is interpretive

- Position, size and framing of every pane are unchanged and stay with the module that builds each place, under that module's own sources.
- The mirrored sky reads the same palette and sun direction as the visible sky, so it follows day, sunset, night and the chosen look.
- **Interpretive:** the skyline mirrored below the sky is generic. It assumes something stands 8 m opposite, with varied roof heights in town and a canopy line above 40-47 m on the mountain. It does not depict any identified building, and nearby people and vehicles are not mirrored.
- **Interpretive:** the dim room behind opaque panes is soft tone only, with no furniture or occupants. Sheer curtains and blinds appear only where the shop print already showed them.

## Marking a new window

Call `markGlazing(material, 'facade' | 'clear', name)` from `glazing-mark.mjs`. Use `facade` when nothing is modelled behind the pane, `clear` when there is. If panes are printed inside a shared sheet, list their cells in `material.userData.glassCells`. Keep "glass" or "glazing" in the name so that wall-grain passes skip it.

The Takeya panes keep their own reflection from the Shin-ike probe. Lit lanterns, including the material named "Urasando glass", are lamps and are left alone.

## Related finishes

`world-appearance.mjs` keeps vermilion and black lacquer as satin dielectrics. Copper roofs now follow the same rule: verdigris is a matte mineral crust, so its metalness is .08 and its roughness at least .78, with the colour scaled to hold the roof's brightness.
