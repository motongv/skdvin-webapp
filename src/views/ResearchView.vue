<template>
  <v-container fluid>
    <PageHeader :title="$t('research.research')" /><v-row>
      <v-col>
        <v-card>
          <v-card-text>
            <ResearchForm />
            <ResearchTable />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import PageHeader from "@/components/PageHeader.vue";
import ResearchForm from "../components/ResearchForm.vue";
import ResearchTable from "../components/ResearchTable.vue";
</script>
