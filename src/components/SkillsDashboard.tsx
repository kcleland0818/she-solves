import { useMemo } from "react";
import { Trophy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import SkillStamp from "./SkillStamp";
import { getCompletedShops } from "@/lib/progress";

interface ShopSkills {
  id: string;
  emoji: string;
  name: string;
  skills: string[];
}

const SHOPS: ShopSkills[] = [
  { id: "smoothie-shop", emoji: "🍓", name: "Berry Bliss Smoothies", skills: ["Ratios", "Percentages", "Discounts"] },
  { id: "bakery", emoji: "🧁", name: "Sweet Crumbs Bakery", skills: ["Identifying Fractions", "Equivalent Fractions", "Comparing Fractions"] },
  { id: "bookstore", emoji: "📚", name: "Page Turner Bookstore", skills: ["Reading Inequalities", "Writing Inequalities", "Comparing With Inequalities"] },
  { id: "arcade", emoji: "🎡", name: "Lucky Stars Arcade", skills: ["Probability of a Single Event", "Comparing Likelihood", "Predicting With Probability"] },
];

const SkillsDashboard = () => {
  const completed = useMemo(() => getCompletedShops(), []);
  const totalSkills = SHOPS.reduce((n, s) => n + s.skills.length, 0);
  const earnedSkills = SHOPS.reduce((n, s) => n + (completed.has(s.id) ? s.skills.length : 0), 0);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="
            fixed z-50
            top-[calc(33%+44px)] right-0 rounded-l-full rounded-r-none w-11 h-11 border-r-0
            md:top-auto md:bottom-4 md:right-36 md:rounded-full md:w-12 md:h-12 md:border-r
            bg-card text-foreground border border-border
            flex items-center justify-center shadow-lg
            hover:scale-105 md:hover:scale-110 transition-transform
            focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
          "
          aria-label={`Open skills dashboard. ${earnedSkills} of ${totalSkills} skills earned.`}
        >
          <Trophy className="w-4 h-4 md:w-5 md:h-5 text-primary" aria-hidden="true" />
          <span className="sr-only">
            {earnedSkills}/{totalSkills} skills
          </span>
        </button>
      </DialogTrigger>

      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" aria-hidden="true" /> Your Skills
          </DialogTitle>
          <DialogDescription>
            {earnedSkills === 0
              ? "Complete a shop to start earning skills!"
              : `You've earned ${earnedSkills} of ${totalSkills} skills so far. Keep going!`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {SHOPS.map((shop) => {
            const earned = completed.has(shop.id);
            return (
              <section key={shop.id} aria-labelledby={`dash-${shop.id}`}>
                <h3
                  id={`dash-${shop.id}`}
                  className="text-sm font-semibold flex items-center gap-2 mb-2"
                >
                  <span aria-hidden="true">{shop.emoji}</span>
                  {shop.name}
                  {earned && (
                    <span className="text-xs font-normal text-primary">· earned</span>
                  )}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {shop.skills.map((skill) =>
                    earned ? (
                      <SkillStamp key={skill} label={skill} />
                    ) : (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-muted-foreground/30 bg-muted/30 px-4 py-1.5 text-sm font-medium text-muted-foreground"
                      >
                        <span aria-hidden="true">🔒</span>
                        {skill}
                      </span>
                    )
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SkillsDashboard;
