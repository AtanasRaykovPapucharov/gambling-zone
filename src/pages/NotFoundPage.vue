<template>
  <div class="window-height column flex-center text-center q-pa-md">
    <h1 class="display q-my-md" style="font-size: 48px">{{ $t('notFound.title') }}</h1>
    <q-btn unelevated color="primary" no-caps :to="{ name: 'title' }" :label="$t('nav.home')" />
  </div>
</template>
