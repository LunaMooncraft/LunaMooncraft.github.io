/**
 * Lets other parts of the page (e.g. the Tech Stack modal) ask the
 * Experience tile to show a certain station. The tile watches this ref.
 */
import { ref } from 'vue'

export const experienceFocus = ref<string | null>(null)
