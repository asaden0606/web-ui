<script lang="ts" setup>
import { ref } from 'vue';

export type CardVariant = 'default' | 'setting' | 'danger' | 'compact' | 'plain' | 'white';

const props = withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    variant?: CardVariant;
    collapsible?: boolean;
    defaultExpanded?: boolean;
    headerDivider?: boolean;
  }>(),
  {
    title: '',
    subtitle: '',
    variant: 'default',
    collapsible: false,
    defaultExpanded: true,
    headerDivider: true,
  }
);

const expanded = ref(props.defaultExpanded);

const toggleExpand = () => {
  if (props.collapsible) {
    expanded.value = !expanded.value;
  }
};
</script>

<template>
  <section class="kabu-card" :class="[`variant-${variant}`, { collapsible }]">
    <header
      v-if="title || $slots.title || $slots.icon || $slots['header-extra']"
      class="kabu-card-header"
      :class="{ 'no-divider': !headerDivider, clickable: collapsible }"
      @click="toggleExpand"
    >
      <div class="kabu-card-title-group">
        <span v-if="$slots.icon" class="kabu-card-icon">
          <slot name="icon" />
        </span>
        <div class="kabu-card-title-text">
          <slot name="title">
            <h3 v-if="title" class="kabu-card-title">{{ title }}</h3>
          </slot>
          <p v-if="subtitle" class="kabu-card-subtitle">{{ subtitle }}</p>
        </div>
      </div>

      <div v-if="$slots['header-extra'] || collapsible" class="kabu-card-extra" @click.stop>
        <slot name="header-extra" />
        <button
          v-if="collapsible"
          type="button"
          class="kabu-card-toggle"
          @click="toggleExpand"
        >
          {{ expanded ? '▲ 閉じる' : '▼ 詳細' }}
        </button>
      </div>
    </header>

    <div v-show="!collapsible || expanded" class="kabu-card-body">
      <slot />
    </div>

    <footer v-if="$slots.footer && (!collapsible || expanded)" class="kabu-card-footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style lang="scss" scoped>
.kabu-card {
  color: var(--ui-text, #333333);
  box-sizing: border-box;

  &.variant-default {
    background-color: var(--ui-bg-sub, #eeffee);
    border: 1px solid var(--ui-border-green, #c2e6c2);
    border-radius: 8px;
    padding: 0.9rem 1.1rem;
  }

  &.variant-white {
    background-color: var(--ui-bg, #ffffff);
    border: 1px solid var(--ui-border-green, #c2e6c2);
    border-radius: 8px;
    padding: 1.2rem;
  }

  &.variant-setting,
  &.variant-danger {
    background-color: var(--ui-bg-sub, #eeffee);
    border: 1px solid var(--ui-border-green, #c2e6c2);
    border-radius: 1.5em;
    padding: 1.25rem 1.5rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

    .kabu-card-header {
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
    }

    .kabu-card-title {
      font-size: 1.1rem;
    }
  }

  &.variant-danger .kabu-card-header {
    border-bottom-color: var(--ui-status-danger-border, #fde2e2);

    .kabu-card-icon {
      color: var(--ui-status-danger, #f56c6c);
    }
  }

  &.variant-compact {
    background-color: var(--ui-bg-sub, #eeffee);
    border: 1px solid var(--ui-border-green, #c2e6c2);
    border-radius: 8px;
    padding: 0.5rem 0.7rem;

    .kabu-card-header {
      margin-bottom: 0.5rem;
      padding-bottom: 0.35rem;
    }

    .kabu-card-title {
      font-size: 0.95rem;
    }
  }

  &.variant-plain {
    padding: 0.1rem 0.2rem;

    .kabu-card-header {
      margin-bottom: 0.5rem;
      padding-bottom: 0.35rem;
      border-bottom-color: var(--ui-border-light, #e5e7eb);
    }

    .kabu-card-title {
      font-size: 0.95rem;
    }
  }
}

.kabu-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 0.8rem;
  margin-bottom: 0.75rem;
  padding-bottom: 0.45rem;
  border-bottom: 1px solid var(--ui-border-green, #c2e6c2);

  &.no-divider {
    border-bottom: none;
    padding-bottom: 0;
  }

  &.clickable {
    cursor: pointer;
    user-select: none;
  }
}

.kabu-card-title-group {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  flex: 1;
}

.kabu-card-icon {
  display: inline-flex;
  align-items: center;
  color: var(--ui-primary, #974545);
  flex-shrink: 0;
}

.kabu-card-title-text {
  min-width: 0;
}

.kabu-card-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: bold;
  color: var(--ui-text, #333333);
}

.kabu-card-subtitle {
  margin: 0.2rem 0 0;
  font-size: 0.82rem;
  color: var(--ui-text-sub, #666666);
}

.kabu-card-extra {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
  flex-shrink: 0;
}

.kabu-card-toggle {
  background: transparent;
  border: none;
  color: var(--ui-text-sub, #666666);
  font-size: 0.78rem;
  padding: 0.15rem 0.35rem;
  cursor: pointer;
}

.kabu-card-body {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.kabu-card-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
  padding-top: 0.5rem;
}
</style>
