# @tandem/components

Small HTML builders + the behaviour that brings them to life.

```js
import '@tandem/components/style.css'
import { btn, seg, sw, tabs, meter, bindAll, animateBits } from '@tandem/components'

el.innerHTML = btn('Save', { variant: 'primary', icon: 'check' }) + seg('view', [['list', 'List'], ['grid', 'Grid']], 'list')
bindAll(el, { seg: (name, value) => console.log(name, value) })   // stretchy thumbs, switches, tabs, hover
animateBits(el)                                                    // meters, rings, steps, count-ups
```

Don't want the builders? Copy the HTML from the playground — the CSS works on plain markup.

## Slider and colour swatch
```js
range({ min: 0, max: 100, step: 1, value: 60 })   // <input type="range" class="range">
swatch('#5b4cf0')                                  // <input type="color" class="swatch">
bindAll(root)                                      // keeps the slider's filled track in step
```

