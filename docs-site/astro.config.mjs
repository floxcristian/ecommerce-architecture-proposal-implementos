// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { sidebar } from "./src/sidebar.ts";

// https://astro.build/config
export default defineConfig({
  integrations: [
    starlight({
      title: "",
      favicon: "./src/assets/favicon.ico",
      description:
        "Documentación técnica para arquitectura de e-commerce con microservicios",
      logo: {
        src: "./src/assets/logo-docs.svg",
      },
      defaultLocale: "root",
      locales: {
        root: {
          label: "Español",
          lang: "es",
        },
      },
      editLink: {
        baseUrl:
          "https://github.com/cristhianpabon/ecommerce-architecture-proposal-implementos/edit/main/docs-site/",
      },
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/cristhianpabon/ecommerce-architecture-proposal-implementos",
        },
      ],
      components: {
        Sidebar: "./src/components/starlight/Sidebar.astro",
      },
      customCss: ["./src/styles/custom.css"],
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 4 },
      sidebar,
    }),
  ],
});
