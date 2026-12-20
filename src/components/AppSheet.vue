<script setup lang="ts">
import { ref } from 'vue'
import Glyph from './Glyph.vue'
import { useFocusTrap } from '../composables/useFocusTrap'
import type { Section } from '../data/types'

defineProps<{ section: Section }>()
const emit = defineEmits<{ close: [] }>()

/** Keeps Tab inside the sheet and returns focus to the app icon on close. */
const sheet = ref<HTMLElement | null>(null)
useFocusTrap(sheet)

function external(href: string) {
  return href.startsWith('http')
}
</script>

<template>
  <div ref="sheet" class="sheet" role="dialog" aria-modal="true" :aria-label="section.name">
    <span class="grabber" />

    <header class="head">
      <span class="icon" :class="`tint-${section.tint}`">
        <Glyph :name="section.icon" :size="30" />
      </span>
      <span class="titles">
        <h2>{{ section.name }}</h2>
        <p>{{ section.subtitle }}</p>
      </span>
      <button class="close" type="button" aria-label="Close" @click="emit('close')">
        <Glyph name="close" :size="15" :width="2.4" />
      </button>
    </header>

    <div class="body">
      <!-- Prose, facts and a call to action -->
      <template v-if="section.type === 'text'">
        <p v-for="(para, i) in section.body" :key="i" class="prose">{{ para }}</p>

        <dl v-if="section.facts?.length" class="facts">
          <div v-for="f in section.facts" :key="f.label">
            <dt>{{ f.label }}</dt>
            <dd>{{ f.value }}</dd>
          </div>
        </dl>

        <a
          v-for="a in section.actions ?? []"
          :key="a.href"
          class="cta"
          :href="a.href"
          :target="external(a.href) ? '_blank' : undefined"
          rel="noreferrer"
        >
          <Glyph name="download" :size="17" />{{ a.label }}
        </a>
      </template>

      <!-- Jobs and schools -->
      <ol v-else-if="section.type === 'timeline'" class="timeline">
        <li v-for="item in section.items" :key="item.title + item.period">
          <h3>{{ item.title }}</h3>
          <p class="sub">{{ item.subtitle }}</p>
          <p class="period">{{ item.period }}</p>
          <p class="desc">{{ item.description }}</p>
          <ul v-if="item.tags?.length" class="tags">
            <li v-for="t in item.tags" :key="t">{{ t }}</li>
          </ul>
        </li>
      </ol>

      <!-- Skill groups -->
      <div v-else-if="section.type === 'tags'" class="groups">
        <div v-for="g in section.groups" :key="g.title">
          <h3>{{ g.title }}</h3>
          <ul class="tags">
            <li v-for="t in g.items" :key="t">{{ t }}</li>
          </ul>
        </div>
      </div>

      <!-- Project cards -->
      <div v-else-if="section.type === 'cards'" class="cards">
        <component
          :is="item.href ? 'a' : 'div'"
          v-for="item in section.items"
          :key="item.title"
          class="card"
          :href="item.href"
          :target="item.href && external(item.href) ? '_blank' : undefined"
          rel="noreferrer"
        >
          <div class="card-top">
            <h3>{{ item.title }}</h3>
            <Glyph v-if="item.href" name="arrowUpRight" :size="15" class="out" />
          </div>
          <p class="sub">{{ item.subtitle }}</p>
          <p class="desc">{{ item.description }}</p>
          <ul v-if="item.tags?.length" class="tags">
            <li v-for="t in item.tags" :key="t">{{ t }}</li>
          </ul>
        </component>
      </div>

      <!-- Testimonials -->
      <div v-else-if="section.type === 'quotes'" class="quotes">
        <figure v-for="q in section.items" :key="q.author">
          <blockquote>{{ q.quote }}</blockquote>
          <figcaption><strong>{{ q.author }}</strong>{{ q.role }}</figcaption>
        </figure>
      </div>

      <!-- Link folder -->
      <div v-else-if="section.type === 'links'" class="links">
        <a
          v-for="l in section.items"
          :key="l.label"
          class="link"
          :href="l.href"
          :target="external(l.href) ? '_blank' : undefined"
          rel="noreferrer"
        >
          <span class="chip" :class="`tint-${l.tint}`"><Glyph :name="l.icon" :size="19" /></span>
          <span>{{ l.label }}</span>
          <Glyph name="arrowUpRight" :size="14" class="out" />
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sheet {
  position: absolute;
  inset: 34px 7px 7px;
  z-index: 8;
  display: flex;
  flex-direction: column;
  border-radius: 34px;
  overflow: hidden;
  background: var(--glass-strong);
  backdrop-filter: blur(34px) saturate(160%);
  -webkit-backdrop-filter: blur(34px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 -10px 50px rgba(0, 0, 0, 0.55);
}

.grabber {
  width: 36px;
  height: 5px;
  margin: 9px auto 0;
  flex: none;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.3);
}

.head {
  width: 100%;
  max-width: var(--sheet-max, none);
  margin-inline: auto;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 14px 18px 14px;
  flex: none;
}

.icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  flex: none;
  border-radius: var(--radius-icon);
  color: #fff;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.2) inset;
}

.titles { flex: 1; min-width: 0; }
.titles h2 { margin: 0; font-size: 22px; font-weight: 700; letter-spacing: -0.4px; }
.titles p { margin: 2px 0 0; font-size: 13px; color: var(--text-dim); }

.close {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.14);
  transition: background 0.2s var(--ease);
}

.close:hover { background: rgba(255, 255, 255, 0.26); color: #fff; }

.body {
  flex: 1;
  width: 100%;
  max-width: var(--sheet-max, none);
  margin-inline: auto;
  overflow-y: auto;
  padding: 0 18px 26px;
  -webkit-overflow-scrolling: touch;
}

.prose { margin: 0 0 12px; font-size: 14.5px; line-height: 1.55; color: rgba(255, 255, 255, 0.86); }

.facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 10px;
  margin: 18px 0 0;
}

.facts > div {
  padding: 11px 13px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.facts dt { font-size: 11px; color: var(--text-dim); }
.facts dd { margin: 3px 0 0; font-size: 14px; font-weight: 600; }

.cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding: 11px 18px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border-radius: 999px;
  background: var(--t-blue);
  transition: transform 0.2s var(--ease), filter 0.2s var(--ease);
}

.cta:hover { transform: translateY(-2px); filter: brightness(1.08); }

.timeline { list-style: none; margin: 0; padding: 0; }

.timeline > li {
  position: relative;
  padding: 0 0 20px 18px;
  border-left: 1.5px solid rgba(255, 255, 255, 0.14);
}

.timeline > li:last-child { border-left-color: transparent; padding-bottom: 4px; }

.timeline > li::before {
  content: '';
  position: absolute;
  left: -5.5px;
  top: 5px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #8ab4ff;
  box-shadow: 0 0 0 3px rgba(138, 180, 255, 0.18);
}

h3 { margin: 0; font-size: 15.5px; font-weight: 700; letter-spacing: -0.2px; }
.sub { margin: 2px 0 0; font-size: 13.5px; color: rgba(255, 255, 255, 0.8); }
.period { margin: 3px 0 0; font-size: 11.5px; color: var(--text-dim); font-variant-numeric: tabular-nums; }
.desc { margin: 8px 0 0; font-size: 13.5px; line-height: 1.5; color: rgba(255, 255, 255, 0.78); }

.tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 0; padding: 0; list-style: none; }

.tags li {
  padding: 4px 10px;
  font-size: 11.5px;
  font-weight: 500;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.groups { display: flex; flex-direction: column; gap: 18px; }
.groups h3 { margin-bottom: 2px; font-size: 13px; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.6px; }

.cards { display: grid; gap: 11px; }

.card {
  display: block;
  padding: 14px 15px;
  text-decoration: none;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.07);
  transition: background 0.2s var(--ease), transform 0.2s var(--ease);
}

a.card:hover { background: rgba(255, 255, 255, 0.12); transform: translateY(-2px); }
.card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.out { color: var(--text-dim); flex: none; }

.quotes { display: grid; gap: 12px; }

.quotes figure {
  margin: 0;
  padding: 15px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

blockquote { margin: 0; font-size: 14.5px; line-height: 1.55; }
blockquote::before { content: '\201C'; }
blockquote::after { content: '\201D'; }

figcaption { margin-top: 10px; display: flex; flex-direction: column; font-size: 12px; color: var(--text-dim); }
figcaption strong { font-size: 13px; color: var(--text); }

.links { display: grid; gap: 8px; }

.link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 13px;
  font-size: 14.5px;
  font-weight: 550;
  text-decoration: none;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.07);
  transition: background 0.2s var(--ease);
}

.link:hover { background: rgba(255, 255, 255, 0.14); }
.link > span:nth-child(2) { flex: 1; }

.chip {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  color: #fff;
}

.tint-blue { background: var(--t-blue); }
.tint-indigo { background: var(--t-indigo); }
.tint-violet { background: var(--t-violet); }
.tint-green { background: var(--t-green); }
.tint-orange { background: var(--t-orange); }
.tint-amber { background: var(--t-amber); }
.tint-yellow { background: var(--t-yellow); }
.tint-rose { background: var(--t-rose); }
.tint-cyan { background: var(--t-cyan); }
.tint-slate { background: var(--t-slate); }
</style>
