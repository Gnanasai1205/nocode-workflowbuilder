import { ExternalLinkIcon, PlusIcon, Settings } from "lucide-react";
import { Link } from "wouter";
import React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const stacksData = [
  {
    title: "Chat With AI",
    description: "Chat with a smart AI",
  },
  {
    title: "Content Writer",
    description: "Helps you write content",
  },
  {
    title: "Content Summarizer",
    description: "Helps you summarize content",
  },
  {
    title: "Information Finder",
    description: "Helps you find relevant information",
  },
];

export const Element = (): JSX.Element => {
  return (
    <div className="bg-[#f6f6f6] min-h-screen w-full">
      <div className="max-w-[1440px] mx-auto bg-[#f6f6f6] relative">
        <header className="w-full h-[55px] bg-white border border-[#e4e8ee]">
          <div className="flex items-center justify-between px-[50px] py-[11px]">
            <div className="flex items-center gap-2">
              <img
                className="w-[25px] h-[25px] object-cover"
                alt="Frame"
                src="/figmaAssets/frame-1000003278--2--2.png"
              />
              <div className="[font-family:'Inter',Helvetica] font-semibold text-slate-900 text-lg tracking-[-0.54px]">
                GenAI Stack
              </div>
            </div>

            <Avatar className="w-8 h-[30px] bg-[#b0ace9]">
              <AvatarFallback className="bg-[#b0ace9] text-white text-sm font-medium tracking-[-0.14px]">
                S
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="px-[51px] pt-[33px]">
          <div className="flex items-center justify-between mb-[12px]">
            <h1 className="[font-family:'Inter',Helvetica] font-semibold text-slate-900 text-2xl tracking-[-0.96px] leading-7">
              My Stacks
            </h1>

            <div className="flex gap-3">
              <Link href="/workflow-builder">
                <Button className="bg-[#6366f1] hover:bg-[#5856eb] text-white h-10 px-[15px] py-[9px] rounded-lg">
                  <Settings className="w-4 h-4 mr-[7px]" />
                  Workflow Builder
                </Button>
              </Link>
              <Button className="bg-[#44924c] hover:bg-[#3a7d41] text-white h-10 px-[15px] py-[9px] rounded-lg">
                <PlusIcon className="w-4 h-4 mr-[7px]" />
                New Stack
              </Button>
            </div>
          </div>

          <Separator className="bg-[#e4e8ee] h-0.5 mb-[36px]" />

          <div className="flex items-center gap-8">
            {stacksData.map((stack, index) => (
              <Card
                key={index}
                className="w-[311px] h-[168px] bg-white rounded-[10px] border border-[#e4e8ee] shadow-[0px_-1px_100px_#00000012]"
              >
                <CardContent className="p-[27px] pt-[30px]">
                  <div className="flex flex-col gap-[33px]">
                    <div className="flex flex-col gap-[7px]">
                      <h3 className="[font-family:'Inter',Helvetica] font-medium text-black text-base tracking-[-0.32px] whitespace-nowrap">
                        {stack.title}
                      </h3>
                      <p className="[font-family:'Inter',Helvetica] font-medium text-[#666666bf] text-sm leading-5 w-[223px]">
                        {stack.description}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        variant="outline"
                        className="h-auto px-2.5 py-[9px] rounded-[5px] border-[#d5d5d5] hover:bg-gray-50"
                      >
                        <span className="[font-family:'Inter',Helvetica] font-medium text-slate-900 text-sm tracking-[-0.14px] mr-[7px]">
                          Edit Stack
                        </span>
                        <ExternalLinkIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};
