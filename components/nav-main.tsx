"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

type NavSubItem = {
  title: string;
  url: string;
};

export type NavMainItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  items?: NavSubItem[];
};

type NavMainProps = {
  items: NavMainItem[];
  label?: string;
};

export function NavMain({ items, label = "Platform" }: NavMainProps) {
  const pathname = usePathname();

  return (
    <SidebarGroup className="px-2">
      <SidebarGroupLabel className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/50">
        {label}
      </SidebarGroupLabel>

      <SidebarMenu className="gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const hasChildren = Boolean(item.items?.length);
          const isActive = isRouteActive(pathname, item.url);

          if (!hasChildren) {
            return (
              <SidebarMenuItem key={item.title}>
                <Link href={item.url}>
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.title}
                    className={[
                      "group/nav-item relative h-10 overflow-hidden rounded-xl px-3",
                      "transition-all duration-200 ease-out",
                      "hover:translate-x-0.5 hover:bg-sidebar-accent",
                      "data-[active=true]:bg-sidebar-primary/10",
                      "data-[active=true]:font-semibold",
                      "data-[active=true]:text-sidebar-primary",
                      "data-[active=true]:shadow-sm",
                    ].join(" ")}
                  >
                    <span
                      aria-hidden="true"
                      className={[
                        "absolute inset-y-2 left-0 w-0.5 rounded-full bg-sidebar-primary",
                        "origin-center transition-all duration-200",
                        isActive
                          ? "scale-y-100 opacity-100"
                          : "scale-y-0 opacity-0",
                      ].join(" ")}
                    />

                    <Icon
                      className={[
                        "size-4 shrink-0 transition-all duration-200",
                        "group-hover/nav-item:scale-110",
                        isActive
                          ? "text-sidebar-primary"
                          : "text-sidebar-foreground/65 group-hover/nav-item:text-sidebar-foreground",
                      ].join(" ")}
                    />

                    <span className="truncate">{item.title}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            );
          }

          return (
            <Collapsible
              key={item.title}
              defaultOpen={isActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger className={"w-full"}>
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.title}
                    className={[
                      "group/nav-item relative h-10 rounded-xl px-3 w-full",
                      "transition-all duration-200 ease-out",
                      "hover:translate-x-0.5 hover:bg-sidebar-accent",
                      "data-[active=true]:bg-sidebar-primary/10",
                      "data-[active=true]:font-semibold",
                      "data-[active=true]:text-sidebar-primary",
                      "data-[active=true]:shadow-sm",
                    ].join(" ")}
                  >
                    <span
                      aria-hidden="true"
                      className={[
                        "absolute inset-y-2 left-0 w-0.5 rounded-full bg-sidebar-primary",
                        "transition-all duration-200 flex gap-1",
                        isActive
                          ? "scale-y-100 opacity-100"
                          : "scale-y-0 opacity-0",
                      ].join(" ")}
                    />

                    <Icon
                      className={[
                        "size-4 shrink-0 transition-all duration-200",
                        "group-hover/nav-item:scale-110",
                        isActive
                          ? "text-sidebar-primary"
                          : "text-sidebar-foreground/65 group-hover/nav-item:text-sidebar-foreground",
                      ].join(" ")}
                    />

                    <span className="truncate">{item.title}</span>

                    <ChevronRight
                      className={[
                        "ml-auto size-4 shrink-0 text-sidebar-foreground/50",
                        "transition-transform duration-300 ease-out",
                        "group-data-[state=open]/collapsible:rotate-90",
                      ].join(" ")}
                    />
                  </SidebarMenuButton>
                </CollapsibleTrigger>

                <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                  <SidebarMenuSub className="mx-3 mt-1 border-l border-sidebar-border/80 px-2 py-1">
                    {item.items?.map((subItem) => {
                      const isSubItemActive = isExactOrNestedRoute(
                        pathname,
                        subItem.url,
                      );

                      return (
                        <SidebarMenuSubItem key={subItem.title}>
                          <Link href={subItem.url}>
                            <SidebarMenuSubButton
                              isActive={isSubItemActive}
                              className={[
                                "group/sub-item relative min-h-9 rounded-lg px-3",
                                "transition-all duration-200 ease-out",
                                "hover:translate-x-1 hover:bg-sidebar-accent",
                                "data-[active=true]:bg-sidebar-primary/10",
                                "data-[active=true]:font-medium",
                                "data-[active=true]:text-sidebar-primary",
                              ].join(" ")}
                            >
                              <span
                                aria-hidden="true"
                                className={[
                                  "size-1.5 shrink-0 rounded-full",
                                  "transition-all duration-200",
                                  isSubItemActive
                                    ? "scale-100 bg-sidebar-primary opacity-100"
                                    : "scale-75 bg-sidebar-foreground/30 opacity-70 group-hover/sub-item:scale-100",
                                ].join(" ")}
                              />

                              <span className="truncate">{subItem.title}</span>
                            </SidebarMenuSubButton>
                          </Link>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}

function isRouteActive(pathname: string, url: string) {
  if (url === "/dashboard") {
    return pathname === "/dashboard";
  }

  return pathname === url || pathname.startsWith(`${url}/`);
}

function isExactOrNestedRoute(pathname: string, url: string) {
  /*
   * Listing routes should remain exact so:
   * /datasets does not stay active on /datasets/new.
   */
  const exactRoutes = ["/datasets", "/reports", "/dashboard"];

  if (exactRoutes.includes(url)) {
    return pathname === url;
  }

  return pathname === url || pathname.startsWith(`${url}/`);
}

// "use client";

// import Link from "next/link";
// import { ChevronRight } from "lucide-react";
// import type { LucideIcon } from "lucide-react";
// import { usePathname } from "next/navigation";

// import {
//   Collapsible,
//   CollapsibleContent,
//   CollapsibleTrigger,
// } from "@/components/ui/collapsible";
// import {
//   SidebarGroup,
//   SidebarGroupLabel,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
//   SidebarMenuSub,
//   SidebarMenuSubButton,
//   SidebarMenuSubItem,
// } from "@/components/ui/sidebar";

// type NavMainItem = {
//   title: string;
//   url: string;
//   icon: LucideIcon;
//   items?: Array<{
//     title: string;
//     url: string;
//   }>;
// };

// type NavMainProps = {
//   items: NavMainItem[];
// };

// export function NavMain({ items }: NavMainProps) {
//   const pathname = usePathname();

//   return (
//     <SidebarGroup>
//       <SidebarGroupLabel>Platform</SidebarGroupLabel>

//       <SidebarMenu>
//         {items.map((item) => {
//           const Icon = item.icon;

//           const isActive =
//             pathname === item.url || pathname.startsWith(`${item.url}/`);

//           const hasChildren = Boolean(item.items?.length);

//           if (!hasChildren) {
//             return (
//               <SidebarMenuItem key={item.title}>
//                 <SidebarMenuButton isActive={isActive} tooltip={item.title}>
//                   <Link href={item.url} className="flex gap-1">
//                     <Icon className="size-4" />
//                     <span>{item.title}</span>
//                   </Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>
//             );
//           }

//           return (
//             <Collapsible
//               key={item.title}
//               defaultOpen={isActive}
//               className="group/collapsible"
//             >
//               <SidebarMenuItem>
//                 <CollapsibleTrigger>
//                   <SidebarMenuButton isActive={isActive} tooltip={item.title}>
//                     <Icon className="size-4" />

//                     <span>{item.title}</span>

//                     <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
//                   </SidebarMenuButton>
//                 </CollapsibleTrigger>

//                 <CollapsibleContent>
//                   <SidebarMenuSub>
//                     {item.items?.map((subItem) => {
//                       const isSubItemActive =
//                         pathname === subItem.url ||
//                         pathname.startsWith(`${subItem.url}/`);

//                       return (
//                         <SidebarMenuSubItem key={subItem.title}>
//                           <SidebarMenuSubButton isActive={isSubItemActive}>
//                             <Link href={subItem.url}>
//                               <span>{subItem.title}</span>
//                             </Link>
//                           </SidebarMenuSubButton>
//                         </SidebarMenuSubItem>
//                       );
//                     })}
//                   </SidebarMenuSub>
//                 </CollapsibleContent>
//               </SidebarMenuItem>
//             </Collapsible>
//           );
//         })}
//       </SidebarMenu>
//     </SidebarGroup>
//   );
// }
