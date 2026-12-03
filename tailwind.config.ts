import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        apothecary: {
          leaf: "hsl(var(--apothecary-leaf))",
          "leaf-foreground": "hsl(var(--apothecary-leaf-foreground))",
          brass: "hsl(var(--apothecary-brass))",
          petal: "hsl(var(--apothecary-petal))",
          "petal-foreground": "hsl(var(--apothecary-petal-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        smoothie: {
          strawberry: "hsl(var(--smoothie-strawberry))",
          banana: "hsl(var(--smoothie-banana))",
          blueberry: "hsl(var(--smoothie-blueberry))",
          mango: "hsl(var(--smoothie-mango))",
        },
        bakery: {
          cream: "hsl(var(--bakery-cream))",
          frosting: "hsl(var(--bakery-frosting))",
          "frosting-deep": "hsl(var(--bakery-frosting-deep))",
          chocolate: "hsl(var(--bakery-chocolate))",
          crust: "hsl(var(--bakery-crust))",
          tray: "hsl(var(--bakery-tray))",
        },
        bookstore: {
          parchment: "hsl(var(--bookstore-parchment))",
          ink: "hsl(var(--bookstore-ink))",
          leather: "hsl(var(--bookstore-leather))",
          "leather-deep": "hsl(var(--bookstore-leather-deep))",
          gold: "hsl(var(--bookstore-gold))",
          shelf: "hsl(var(--bookstore-shelf))",
        },
        arcade: {
          neon: "hsl(var(--arcade-neon))",
          deep: "hsl(var(--arcade-deep))",
          gold: "hsl(var(--arcade-gold))",
          red: "hsl(var(--arcade-red))",
          blue: "hsl(var(--arcade-blue))",
          green: "hsl(var(--arcade-green))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.4s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
