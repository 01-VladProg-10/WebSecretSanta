import type { Directive } from 'vue'

// v-focus: puts the cursor in the element when it appears
export const vFocus: Directive<HTMLElement> = {
  mounted(el) {
    el.focus()
  },
}
