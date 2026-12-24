// Builders tag the glazing they own; architectural-glass.mjs finds the tag and
// gives every pane the same response. The name also keeps glazing out of
// surface-grain passes, which skip materials named as glass or glazing.
//   facade: opaque pane in front of an unmodelled room.
//   clear:  transparent pane with real geometry behind it.
export function markGlazing(material,kind='facade',name=''){
 material.userData.architecturalGlass=kind;
 if(name&&!material.name)material.name=name;
 return material;
}
