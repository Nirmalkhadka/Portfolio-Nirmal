import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { seedProjects, seedSkills } from "@/content/seed";
import { getPublicClient } from "@/lib/supabase/server";
import type { Project, Skill, SkillGroup } from "@/lib/types";

/**
 * Projects and skills are read from Supabase and cached. Edits in the Supabase
 * table editor show up within about a minute (cacheLife "minutes"), or
 * immediately if a database webhook calls /api/revalidate.
 *
 * If Supabase is not configured or fails, the bundled seed data is used so the
 * site never renders empty.
 */

const PROJECT_COLUMNS =
  "slug,title,summary,stack,category,year,role,repo_url,live_url,featured,sort_order";

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");

  const supabase = getPublicClient();
  if (!supabase) return seedProjects.filter((project) => project.slug !== "super-krishak");

  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    if (error) console.error("[data] projects fallback:", error.message);
    return seedProjects.filter((project) => project.slug !== "super-krishak");
  }
  return (data as Project[]).filter((project) => project.slug !== "super-krishak");
}

export async function getSkillGroups(): Promise<SkillGroup[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("skills");

  let skills: Skill[] = seedSkills;
  const supabase = getPublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("skills")
      .select("name,group_name,sort_order")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });
    if (error) console.error("[data] skills fallback:", error.message);
    else if (data?.length) skills = data as Skill[];
  }

  const groups = new Map<string, string[]>();
  for (const s of skills) {
    const list = groups.get(s.group_name) ?? [];
    list.push(s.name);
    groups.set(s.group_name, list);
  }
  return [...groups].map(([name, list]) => ({ name, skills: list }));
}
