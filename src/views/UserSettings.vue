<template>
  <v-container fluid>
    <PageHeader :title="$t('users')" />
    <v-row>
      <v-col><UserTable /></v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import PageHeader from "@/components/PageHeader.vue";
import UserTable from "../components/settings/UserTable.vue";
</script>
