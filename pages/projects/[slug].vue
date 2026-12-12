<script setup lang="ts">
import { IconArrowLeft } from "@tabler/icons-vue";
import type { Project } from "~/types/project";

const route = useRoute();
const { t, locale } = useI18n();
const localePath = useLocalePath();
const siteUrl = normalizeSiteUrl(useRuntimeConfig().public.siteUrl);

const slug = computed(() => String(route.params.slug));

const { data: project, status } = await useAsyncData<Project | null>(
  () => `project-${slug.value}`,
  () => queryCollection("projects").where("slug", "=", slug.value).first(),
  { watch: [slug] },
);

const PROJECT_NOT_FOUND = { statusCode: 404, statusMessage: "Project not found" };

if (!project.value) {
  throw createError({ ...PROJECT_NOT_FOUND, fatal: true });
}

watch(status, (value) => {
  if (value === "success" && !project.value) {
    showError(PROJECT_NOT_FOUND);
  }
});

const currentLocale = computed(() => toSiteLocale(locale.value));
const content = computed(() => project.value?.[currentLocale.value]);
const pageTitle = computed(() => `${content.value?.title ?? ""} | Macéo Jalbert`);
const metaDescription = computed(() => toMetaDescription(content.value?.description ?? ""));
const screenshots = computed(() => (project.value ? getScreenshots(project.value) : []));
const socialImage = computed(() => {
  const path = project.value ? getSocialImage(project.value) : undefined;
  return path ? `${siteUrl}${path}` : undefined;
});

const socialImageAlt = computed(() => (socialImage.value ? content.value?.title : undefined));

const projectJsonLd = computed(() =>
  project.value
    ? serializeJsonLd(
        buildProjectJsonLd({
          project: project.value,
          locale: currentLocale.value,
          siteUrl,
          pagePath: localePath(`/projects/${project.value.slug}`),
        }),
      )
    : "",
);

useHead({
  script: [{ type: "application/ld+json", innerHTML: projectJsonLd }],
});

useSeoMeta({
  title: pageTitle,
  description: metaDescription,
  ogTitle: pageTitle,
  ogDescription: metaDescription,
  ogImage: socialImage,
  ogImageAlt: socialImageAlt,
  twitterTitle: pageTitle,
  twitterDescription: metaDescription,
  twitterImage: socialImage,
  twitterImageAlt: socialImageAlt,
});
</script>

<template>
  <div class="bg-primary min-h-screen text-primary flex flex-col justify-between">
    <Navigation />

    <main v-if="project && content" class="max-w-4xl mx-auto px-6 py-12 flex-grow w-full">
      <div class="mb-8">
        <NuxtLink
          :to="localePath('/#projects')"
          class="inline-flex items-center gap-2 text-secondary hover:text-accent transition-colors duration-200 text-sm font-medium group"
        >
          <IconArrowLeft class="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>{{ t("project-page-back") }}</span>
        </NuxtLink>
      </div>

      <header
        :class="[
          'mb-10 border-b border-default pb-8 grid gap-8 items-center',
          project.image ? 'md:grid-cols-[1fr_18rem]' : '',
        ]"
      >
        <div>
          <h1 class="text-3xl md:text-4xl font-bold text-heading mb-4">
            {{ content.title }}
          </h1>
          <p class="text-secondary text-lg leading-relaxed whitespace-pre-line">
            {{ content.description }}
          </p>
        </div>
        <img
          v-if="project.image"
          :src="project.image"
          :alt="content.title"
          class="w-full aspect-[4/3] rounded-xl border border-default object-cover object-top"
        />
      </header>

      <div class="space-y-10">
        <section class="space-y-4">
          <h2 class="text-2xl font-semibold text-heading">{{ t("project-page-about") }}</h2>
          <p
            v-for="paragraph in content.longDescription"
            :key="paragraph"
            class="text-secondary leading-relaxed"
          >
            {{ paragraph }}
          </p>
        </section>

        <section class="space-y-4">
          <h2 class="text-2xl font-semibold text-heading">{{ t("project-page-stack") }}</h2>
          <ProjectStack :stack="project.stack" />
        </section>

        <section v-if="screenshots.length > 0" class="space-y-4">
          <h2 class="text-2xl font-semibold text-heading">{{ t("project-page-screenshots") }}</h2>
          <ProjectGallery :images="screenshots" :project-title="content.title" />
        </section>

        <section v-if="project.uptimeStatus" class="space-y-4">
          <h2 class="text-2xl font-semibold text-heading">{{ t("homelab-component-status-title") }}</h2>
          <HomelabStatus />
        </section>

        <section class="space-y-4">
          <h2 class="text-2xl font-semibold text-heading">{{ t("project-page-links") }}</h2>
          <div class="flex flex-wrap gap-3">
            <a
              v-if="isExternalLink(project.link)"
              :href="project.link"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary"
            >
              {{ t("project-page-code") }}
            </a>
            <a
              v-if="project.demo"
              :href="project.demo"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary"
            >
              {{ t("project-page-demo") }}
            </a>
            <a
              v-if="project.video"
              :href="project.video"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-primary"
            >
              {{ t("project-page-video") }}
            </a>
          </div>
        </section>
      </div>
    </main>

    <Footer />
  </div>
</template>
