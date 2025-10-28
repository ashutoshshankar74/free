// // Debug.tsx
// import React, { useState, useEffect, useRef } from "react"
// import { useQuery, useQueryClient } from "react-query"
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
// import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism"
// // Assuming Solutions.tsx exports ContentSection and ComplexitySection
// import { ComplexitySection, ContentSection } from "./Solutions" 
// import ScreenshotQueue from "../components/Queue/ScreenshotQueue"
// import {
//   Toast,
//   ToastDescription,
//   ToastMessage,
//   ToastTitle,
//   ToastVariant
// } from "../components/ui/toast"
// import ExtraScreenshotsQueueHelper from "../components/Solutions/SolutionCommands"
// import { diffLines } from "diff"

// // --- Interfaces and Components (CodeComparisonSection) remain the same ---

// type DiffLine = {
//   value: string
//   added?: boolean
//   removed?: boolean
// }

// // Define the expected shape of the solution data in the cache
// interface SolutionData {
//   old_code: string | null;
//   new_code: string | null;
//   thoughts: string[] | null;
//   time_complexity: string | null;
//   space_complexity: string | null;
// }

// const syntaxHighlighterStyles = {
//   ".syntax-line": {
//     whiteSpace: "pre-wrap",
//     wordBreak: "break-word",
//     overflowWrap: "break-word"
//   }
// } as const

// // CodeComparisonSection remains the same, as it takes props
// const CodeComparisonSection = ({
//   oldCode,
//   newCode,
//   isLoading
// }: {
//   oldCode: string | null
//   newCode: string | null
//   isLoading: boolean
// }) => {
//   const computeDiff = () => {
//     if (!oldCode || !newCode) return { leftLines: [], rightLines: [] }

//     // Normalize line endings and clean up the code
//     const normalizeCode = (code: string) => {
//       return code
//         .replace(/\r\n/g, "\n") // Convert Windows line endings to Unix
//         .replace(/\r/g, "\n") // Convert remaining carriage returns
//         .trim() // Remove leading/trailing whitespace
//     }

//     const normalizedOldCode = normalizeCode(oldCode)
//     const normalizedNewCode = normalizeCode(newCode)

//     // Generate the diff
//     const diff = diffLines(normalizedOldCode, normalizedNewCode, {
//       newlineIsToken: true,
//       ignoreWhitespace: true // Changed to true to better handle whitespace differences
//     })

//     // Process the diff to create parallel arrays
//     const leftLines: DiffLine[] = []
//     const rightLines: DiffLine[] = []

//     diff.forEach((part) => {
//       if (part.added) {
//         // Add empty lines to left side
//         leftLines.push(...Array(part.count || 0).fill({ value: "" }))
//         // Add new lines to right side, filter out empty lines at the end
//         rightLines.push(
//           ...part.value
//             .split("\n")
//             .filter((line) => line.length > 0)
//             .map((line) => ({
//               value: line,
//               added: true
//             }))
//         )
//       } else if (part.removed) {
//         // Add removed lines to left side, filter out empty lines at the end
//         leftLines.push(
//           ...part.value
//             .split("\n")
//             .filter((line) => line.length > 0)
//             .map((line) => ({
//               value: line,
//               removed: true
//             }))
//         )
//         // Add empty lines to right side
//         rightLines.push(...Array(part.count || 0).fill({ value: "" }))
//       } else {
//         // Add unchanged lines to both sides
//         const lines = part.value.split("\n").filter((line) => line.length > 0)
//         leftLines.push(...lines.map((line) => ({ value: line })))
//         rightLines.push(...lines.map((line) => ({ value: line })))
//       }
//     })

//     return { leftLines, rightLines }
//   }

//   const { leftLines, rightLines } = computeDiff()

//   return (
//     <div className="space-y-1.5">
//       <h2 className="text-[13px] font-medium text-white tracking-wide">
//         Code Comparison
//       </h2>
//       {isLoading ? (
//         <div className="space-y-1">
//           <div className="mt-3 flex">
//             <p className="text-xs bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 bg-clip-text text-transparent animate-pulse">
//               Loading code comparison...
//             </p>
//           </div>
//         </div>
//       ) : (
//         <div className="flex flex-row gap-0.5 bg-[#161b22] rounded-lg overflow-hidden">
//           {/* Previous Code */}
//           <div className="w-1/2 border-r border-gray-700">
//             <div className="bg-[#2d333b] px-3 py-1.5">
//               <h3 className="text-[11px] font-medium text-gray-200">
//                 Previous Version
//               </h3>
//             </div>
//             <div className="p-3 overflow-x-auto">
//               <SyntaxHighlighter
//                 language="python"
//                 style={dracula}
//                 customStyle={{
//                   maxWidth: "100%",
//                   margin: 0,
//                   padding: "1rem",
//                   whiteSpace: "pre-wrap",
//                   wordBreak: "break-all"
//                 }}
//                 wrapLines={true}
//                 showLineNumbers={true}
//                 lineProps={(lineNumber) => {
//                   const line = leftLines[lineNumber - 1]
//                   return {
//                     style: {
//                       display: "block",
//                       backgroundColor: line?.removed
//                         ? "rgba(139, 0, 0, 0.2)"
//                         : "transparent"
//                     }
//                   }
//                 }}
//               >
//                 {leftLines.map((line) => line.value).join("\n")}
//               </SyntaxHighlighter>
//             </div>
//           </div>

//           {/* New Code */}
//           <div className="w-1/2">
//             <div className="bg-[#2d333b] px-3 py-1.5">
//               <h3 className="text-[11px] font-medium text-gray-200">
//                 New Version
//               </h3>
//             </div>
//             <div className="p-3 overflow-x-auto">
//               <SyntaxHighlighter
//                 language="python"
//                 style={dracula}
//                 customStyle={{
//                   maxWidth: "100%",
//                   margin: 0,
//                   padding: "1rem",
//                   whiteSpace: "pre-wrap",
//                   wordBreak: "break-all"
//                 }}
//                 wrapLines={true}
//                 showLineNumbers={true}
//                 lineProps={(lineNumber) => {
//                   const line = rightLines[lineNumber - 1]
//                   return {
//                     style: {
//                       display: "block",
//                       backgroundColor: line?.added
//                         ? "rgba(0, 139, 0, 0.2)"
//                         : "transparent"
//                     }
//                   }
//                 }}
//               >
//                 {rightLines.map((line) => line.value).join("\n")}
//               </SyntaxHighlighter>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// interface DebugProps {
//   isProcessing: boolean
//   setIsProcessing: (isProcessing: boolean) => void
// }

// const Debug: React.FC<DebugProps> = ({ isProcessing, setIsProcessing }) => {
//   const queryClient = useQueryClient()
//   const contentRef = useRef<HTMLDivElement>(null)

//   // 🛑 REMOVED: Stale state for solution data. We will now use useQuery.
//   // const [oldCode, setOldCode] = useState<string | null>(null)
//   // const [newCode, setNewCode] = useState<string | null>(null)
//   // const [thoughtsData, setThoughtsData] = useState<string[] | null>(null)
//   // const [timeComplexityData, setTimeComplexityData] = useState<string | null>(null)
//   // const [spaceComplexityData, setSpaceComplexityData] = useState<string | null>(null)

//   const [toastOpen, setToastOpen] = useState(false)
//   const [toastMessage, setToastMessage] = useState<ToastMessage>({
//     title: "",
//     description: "",
//     variant: "neutral"
//   })

//   const [isTooltipVisible, setIsTooltipVisible] = useState(false)
//   const [tooltipHeight, setTooltipHeight] = useState(0)

//   // ✅ NEW: Use useQuery to subscribe to and fetch the main solution data from the cache.
//   const { data: newSolution, isLoading: isSolutionLoading } = useQuery<SolutionData | null>({
//     queryKey: ["new_solution"],
//     queryFn: async () => {
//       // Return the data directly from the cache if it exists
//       return queryClient.getQueryData(["new_solution"]) as SolutionData | null
//     },
//     // Set cache options to immediately refetch/show new data when set by the parent process.
//     staleTime: 0,
//     cacheTime: Infinity,
//   })

//   const { data: extraScreenshots = [], refetch } = useQuery({
//     queryKey: ["extras"],
//     queryFn: async () => {
//       try {
//         const existing = await window.electronAPI.getScreenshots()
//         return existing
//       } catch (error) {
//         console.error("Error loading extra screenshots:", error)
//         return []
//       }
//     },
//     staleTime: Infinity,
//     cacheTime: Infinity
//   })

//   const showToast = (
//     title: string,
//     description: string,
//     variant: ToastVariant
//   ) => {
//     setToastMessage({ title, description, variant })
//     setToastOpen(true)
//   }

//   const handleDeleteExtraScreenshot = async (index: number) => {
//     const screenshotToDelete = extraScreenshots[index]

//     try {
//       const response = await window.electronAPI.deleteScreenshot(
//         screenshotToDelete.path
//       )

//       if (response.success) {
//         refetch()
//       } else {
//         console.error("Failed to delete extra screenshot:", response.error)
//       }
//     } catch (error) {
//       console.error("Error deleting extra screenshot:", error)
//     }
//   }

//   useEffect(() => {
//     // 🛑 REMOVED: The logic to get data from cache and set state. This is now handled by useQuery.
    
//     // ✅ NEW: If newSolution data is now available, stop processing
//     if (newSolution) {
//         setIsProcessing(false);
//     }

//     // Set up event listeners
//     const cleanupFunctions = [
//       window.electronAPI.onScreenshotTaken(() => refetch()),
//       window.electronAPI.onResetView(() => refetch()),
//       window.electronAPI.onDebugSuccess(() => {
//         // When debug is successful, invalidate the query to force a fetch/read from the updated cache.
//         queryClient.invalidateQueries(["new_solution"])
//         // setIsProcessing(false) // This is now handled by the newSolution check above
//       }),
//       window.electronAPI.onDebugStart(() => {
//         setIsProcessing(true)
//       }),
//       window.electronAPI.onDebugError((error: string) => {
//         showToast(
//           "Processing Failed",
//           "There was an error debugging your code.",
//           "error"
//         )
//         setIsProcessing(false)
//         console.error("Processing error:", error)
//       })
//     ]

//     // Set up resize observer
//     const updateDimensions = () => {
//       if (contentRef.current) {
//         let contentHeight = contentRef.current.scrollHeight
//         const contentWidth = contentRef.current.scrollWidth
//         if (isTooltipVisible) {
//           contentHeight += tooltipHeight
//         }
//         window.electronAPI.updateContentDimensions({
//           width: contentWidth,
//           height: contentHeight
//         })
//       }
//     }

//     const resizeObserver = new ResizeObserver(updateDimensions)
//     if (contentRef.current) {
//       resizeObserver.observe(contentRef.current)
//     }
//     updateDimensions()

//     return () => {
//       resizeObserver.disconnect()
//       cleanupFunctions.forEach((cleanup) => cleanup())
//     }
//   }, [queryClient, newSolution]) // Added newSolution to dependencies to check for completion

//   const handleTooltipVisibilityChange = (visible: boolean, height: number) => {
//     setIsTooltipVisible(visible)
//     setTooltipHeight(height)
//   }

//   // --- Rendering Logic uses newSolution data now ---
//   return (
//     <div ref={contentRef} className="relative space-y-3 px-4 py-3 ">
//       <Toast
//         open={toastOpen}
//         onOpenChange={setToastOpen}
//         variant={toastMessage.variant}
//         duration={3000}
//       >
//         <ToastTitle>{toastMessage.title}</ToastTitle>
//         <ToastDescription>{toastMessage.description}</ToastDescription>
//       </Toast>

//       {/* Conditionally render the screenshot queue */}
//       <div className="bg-transparent w-fit">
//         <div className="pb-3">
//           <div className="space-y-3 w-fit">
//             <ScreenshotQueue
//               screenshots={extraScreenshots}
//               onDeleteScreenshot={handleDeleteExtraScreenshot}
//               isLoading={isProcessing}
//             />
//           </div>
//         </div>
//       </div>

//       {/* Navbar of commands with the tooltip */}
//       <ExtraScreenshotsQueueHelper
//         extraScreenshots={extraScreenshots}
//         onTooltipVisibilityChange={handleTooltipVisibilityChange}
//       />

//       {/* Main Content */}
//       <div className="w-full text-sm text-black bg-black/60 rounded-md">
//         <div className="rounded-lg overflow-hidden">
//           <div className="px-4 py-3 space-y-4">
//             {/* Thoughts Section */}
//             <ContentSection
//               title="What I Changed"
//               content={
//                 newSolution?.thoughts && ( // ✅ Use newSolution.thoughts
//                   <div className="space-y-3">
//                     <div className="space-y-1">
//                       {newSolution.thoughts.map((thought, index) => (
//                         <div key={index} className="flex items-start gap-2">
//                           <div className="w-1 h-1 rounded-full bg-blue-400/80 mt-2 shrink-0" />
//                           <div>{thought}</div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )
//               }
//               isLoading={isSolutionLoading || !newSolution?.thoughts} // ✅ Update loading check
//             />

//             {/* Code Comparison Section */}
//             <CodeComparisonSection
//               oldCode={newSolution?.old_code || null} // ✅ Use newSolution.old_code
//               newCode={newSolution?.new_code || null} // ✅ Use newSolution.new_code
//               isLoading={isSolutionLoading || !newSolution?.old_code || !newSolution?.new_code} // ✅ Update loading check
//             />

//             {/* Complexity Section */}
//             <ComplexitySection
//               timeComplexity={newSolution?.time_complexity || null} // ✅ Use newSolution.time_complexity
//               spaceComplexity={newSolution?.space_complexity || null} // ✅ Use newSolution.space_complexity
//               isLoading={isSolutionLoading || !newSolution?.time_complexity || !newSolution?.space_complexity} // ✅ Update loading check
//             />
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Debug
// import React, { useState, useEffect, useRef } from "react"
// import { useQuery, useQueryClient } from "react-query"
// import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
// import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism"
// // Removed ComplexitySection, ContentSection import as they are no longer used
// // import { ComplexitySection, ContentSection } from "./Solutions" 
// import ScreenshotQueue from "../components/Queue/ScreenshotQueue"
// import {
//   Toast,
//   ToastDescription,
//   ToastMessage,
//   ToastTitle,
//   ToastVariant
// } from "../components/ui/toast"
// // Assuming this is '../components/Solutions/SolutionCommands' based on the file content you provided next
// import ExtraScreenshotsQueueHelper from "../components/Solutions/SolutionCommands" 
// import { diffLines } from "diff" // Still needed for CodeComparisonSection if you keep it, but we are simplifying.

// type DiffLine = {
//   value: string
//   added?: boolean
//   removed?: boolean
// }

// const syntaxHighlighterStyles = {
//   ".syntax-line": {
//     whiteSpace: "pre-wrap",
//     wordBreak: "break-word",
//     overflowWrap: "break-word"
//   }
// } as const

// // Simplified Code Display Section to show ONLY the new code.
// const SingleCodeDisplay = ({
//   newCode,
//   isLoading
// }: {
//   newCode: string | null
//   isLoading: boolean
// }) => {
//   return (
//     <div className="space-y-1.5">
//       <h2 className="text-[13px] font-medium text-white tracking-wide">
//         Solution Code
//       </h2>
//       {isLoading ? (
//         <div className="space-y-1">
//           <div className="mt-3 flex">
//             <p className="text-xs bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 bg-clip-text text-transparent animate-pulse">
//               Loading solution code...
//             </p>
//           </div>
//         </div>
//       ) : (
//         <div className="bg-[#161b22] rounded-lg overflow-hidden border border-white/10">
//           <div className="bg-[#2d333b] px-3 py-1.5">
//             <h3 className="text-[11px] font-medium text-gray-200">
//               New Version
//             </h3>
//           </div>
//           <div className="overflow-y-auto max-h-[500px] overflow-x-hidden">
//             <SyntaxHighlighter
//               language="python"
//               style={dracula}
//               customStyle={{
//                 maxWidth: "100%",
//                 margin: 0,
//                 padding: "1rem",
//                 whiteSpace: "pre-wrap",
//                 wordBreak: "break-all",
//                 backgroundColor: 'transparent' // Ensure background is transparent if needed
//               }}
//               wrapLines={true}
//               showLineNumbers={true}
//             >
//               {newCode || ''}
//             </SyntaxHighlighter>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }


// interface SolutionData {
//   old_code: string | null;
//   new_code: string | null;
//   thoughts: string[] | null;
//   time_complexity: string | null;
//   space_complexity: string | null;
// }

// interface DebugProps {
//   isProcessing: boolean
//   setIsProcessing: (isProcessing: boolean) => void
// }

// const Debug: React.FC<DebugProps> = ({ isProcessing, setIsProcessing }) => {
//   const queryClient = useQueryClient()
//   const contentRef = useRef<HTMLDivElement>(null)

//   const [toastOpen, setToastOpen] = useState(false)
//   const [toastMessage, setToastMessage] = useState<ToastMessage>({
//     title: "",
//     description: "",
//     variant: "neutral"
//   })

//   const [isTooltipVisible, setIsTooltipVisible] = useState(false)
//   const [tooltipHeight, setTooltipHeight] = useState(0)

//   // Fetch solution data
//   const { data: newSolution, isLoading: isSolutionLoading } = useQuery<SolutionData | null>({
//     queryKey: ["new_solution"],
//     queryFn: async () => {
//       return queryClient.getQueryData(["new_solution"]) as SolutionData | null
//     },
//     staleTime: 0,
//     cacheTime: Infinity,
//   })

//   // Fetch screenshots (existing query)
//   const { data: extraScreenshots = [], refetch } = useQuery({
//     queryKey: ["extras"],
//     queryFn: async () => {
//       try {
//         const existing = await window.electronAPI.getScreenshots()
//         return existing
//       } catch (error) {
//         console.error("Error loading extra screenshots:", error)
//         return []
//       }
//     },
//     staleTime: Infinity,
//     cacheTime: Infinity
//   })

//   const showToast = (
//     title: string,
//     description: string,
//     variant: ToastVariant
//   ) => {
//     setToastMessage({ title, description, variant })
//     setToastOpen(true)
//   }

//   const handleDeleteExtraScreenshot = async (index: number) => {
//     const screenshotToDelete = extraScreenshots[index]

//     try {
//       const response = await window.electronAPI.deleteScreenshot(
//         screenshotToDelete.path
//       )

//       if (response.success) {
//         refetch()
//       } else {
//         console.error("Failed to delete extra screenshot:", response.error)
//       }
//     } catch (error) {
//       console.error("Error deleting extra screenshot:", error)
//     }
//   }

//   useEffect(() => {
//     if (newSolution) {
//       setIsProcessing(false) 
//     }

//     // Set up event listeners
//     const cleanupFunctions = [
//       window.electronAPI.onScreenshotTaken(() => refetch()),
//       window.electronAPI.onResetView(() => refetch()),
//       window.electronAPI.onDebugSuccess(() => {
//         queryClient.invalidateQueries(["new_solution"])
//       }),
//       window.electronAPI.onDebugStart(() => {
//         setIsProcessing(true)
//       }),
//       window.electronAPI.onDebugError((error: string) => {
//         showToast(
//           "Processing Failed",
//           "There was an error debugging your code.",
//           "error"
//         )
//         setIsProcessing(false)
//         console.error("Processing error:", error)
//       })
//     ]

//     // Set up resize observer
//     const updateDimensions = () => {
//       if (contentRef.current) {
//         let contentHeight = contentRef.current.scrollHeight
//         const contentWidth = contentRef.current.scrollWidth
//         if (isTooltipVisible) {
//           contentHeight += tooltipHeight
//         }
//         window.electronAPI.updateContentDimensions({
//           width: contentWidth,
//           height: contentHeight
//         })
//       }
//     }

//     const resizeObserver = new ResizeObserver(updateDimensions)
//     if (contentRef.current) {
//       resizeObserver.observe(contentRef.current)
//     }
//     updateDimensions()

//     return () => {
//       resizeObserver.disconnect()
//       cleanupFunctions.forEach((cleanup) => cleanup())
//     }
//   }, [queryClient, newSolution, isTooltipVisible, tooltipHeight]) // Added newSolution and tooltip states to dependencies

//   const handleTooltipVisibilityChange = (visible: boolean, height: number) => {
//     setIsTooltipVisible(visible)
//     setTooltipHeight(height)
//   }

//   return (
//     <div ref={contentRef} className="relative space-y-3 px-4 py-3 ">
//       <Toast
//         open={toastOpen}
//         onOpenChange={setToastOpen}
//         variant={toastMessage.variant}
//         duration={3000}
//       >
//         <ToastTitle>{toastMessage.title}</ToastTitle>
//         <ToastDescription>{toastMessage.description}</ToastDescription>
//       </Toast>

//       {/* Conditionally render the screenshot queue */}
//       <div className="bg-transparent w-fit">
//         <div className="pb-3">
//           <div className="space-y-3 w-fit">
//             <ScreenshotQueue
//               screenshots={extraScreenshots}
//               onDeleteScreenshot={handleDeleteExtraScreenshot}
//               isLoading={isProcessing}
//             />
//           </div>
//         </div>
//       </div>

//       {/* Navbar of commands with the tooltip */}
//       <ExtraScreenshotsQueueHelper
//         extraScreenshots={extraScreenshots}
//         onTooltipVisibilityChange={handleTooltipVisibilityChange}
//       />

//       {/* Main Content: Use high transparency bg-black/80 */}
//       <div className="w-full text-sm text-white bg-black/80 rounded-md">
//         <div className="rounded-lg overflow-hidden">
//           <div className="px-4 py-3 space-y-4">
//             {/* Show Only New Code */}
//             <SingleCodeDisplay
//               newCode={newSolution?.new_code || null}
//               isLoading={isSolutionLoading || !newSolution?.new_code}
//             />

//             {/* 🛑 Removed: Thoughts Section (ContentSection) */}
//             {/* 🛑 Removed: Code Comparison Section (CodeComparisonSection/Inline logic for Old Code) */}
//             {/* 🛑 Removed: Complexity Section (ComplexitySection) */}
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Debug

import React, { useState, useEffect, useRef } from "react"
import { useQuery, useQueryClient } from "react-query"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism"
import ScreenshotQueue from "../components/Queue/ScreenshotQueue"
import {
  Toast,
  ToastDescription,
  ToastMessage,
  ToastTitle,
  ToastVariant
} from "../components/ui/toast"
import ExtraScreenshotsQueueHelper from "../components/Solutions/SolutionCommands" 
// Note: diffLines is no longer needed since we removed CodeComparisonSection

// Define a minimalist style for code and text
const minimalistStyles = {
    // Style for the code container
  "code[class*=\"language-\"]": {
    backgroundColor: 'transparent',
    color: '#888888', // Faded light gray text
    fontSize: '10px',
  },
  // Style for the line numbers
  ".code-line-number": {
    color: '#444444', // Very dark gray for line numbers
    fontSize: '10px',
  }
} as const;


// --------------------------------------------------------------------------------
// New: Thoughts/Reasoning Section (Reintroducing essential debug info)
// --------------------------------------------------------------------------------
const DebugThoughts = ({
  thoughts,
  complexity,
  isLoading
}: {
  thoughts: string[] | null
  complexity: { time: string | null; space: string | null }
  isLoading: boolean
}) => {
  return (
    <div className="space-y-1.5">
      <h2 className="text-[10px] font-medium text-gray-500 tracking-wide uppercase">
        AI Reasoning
      </h2>
      {isLoading ? (
        <p className="text-[10px] text-gray-700 animate-pulse">Loading analysis...</p>
      ) : (
        <div className="max-h-24 overflow-y-auto transparent-scrollbar space-y-0.5">
          {(thoughts || []).map((thought, index) => (
            <p key={index} className="text-[10px] text-gray-400">
              {thought}
            </p>
          ))}
          <div className="pt-1 text-[10px] text-gray-500 font-mono">
            <span>Time: {complexity.time || 'N/A'}</span>
            <span className="mx-1">|</span>
            <span>Space: {complexity.space || 'N/A'}</span>
          </div>
        </div>
      )}
    </div>
  )
}


// --------------------------------------------------------------------------------
// Single Code Display (Updated for transparency and small font)
// --------------------------------------------------------------------------------
const SingleCodeDisplay = ({
  newCode,
  isLoading
}: {
  newCode: string | null
  isLoading: boolean
}) => {
  return (
    <div className="space-y-1">
      <h2 className="text-[10px] font-medium text-gray-500 tracking-wide uppercase">
        Suggested Code
      </h2>
      {isLoading ? (
        <div className="mt-1 flex">
          <p className="text-[10px] text-gray-700 animate-pulse">
            Loading code...
          </p>
        </div>
      ) : (
        // Remove background color, use very faint border
        <div className="rounded-md border border-white/5 overflow-hidden">
          <div className="bg-white/5 px-2 py-0.5"> {/* Faint header bar */}
            <h3 className="text-[9px] font-medium text-gray-500">
              New Version
            </h3>
          </div>
          <div className="overflow-y-auto max-h-[150px] overflow-x-hidden transparent-scrollbar">
            <SyntaxHighlighter
              // Note: language is hardcoded to 'python', should ideally be dynamic
              language="python"
              style={{ ...dracula, ...minimalistStyles }}
              customStyle={{
                maxWidth: "100%",
                margin: 0,
                padding: "0.5rem", // Reduced padding
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
                backgroundColor: 'transparent'
              }}
              lineProps={{ className: 'syntax-line' }} // Added lineProps
              wrapLines={true}
              showLineNumbers={true}
            >
              {newCode || ''}
            </SyntaxHighlighter>
          </div>
        </div>
      )}
    </div>
  )
}


// --------------------------------------------------------------------------------
// Main Debug Component (Updated for transparency and minimalist layout)
// --------------------------------------------------------------------------------
interface SolutionData {
  old_code: string | null;
  new_code: string | null;
  thoughts: string[] | null;
  time_complexity: string | null;
  space_complexity: string | null;
}

interface DebugProps {
  isProcessing: boolean
  setIsProcessing: (isProcessing: boolean) => void
}

const Debug: React.FC<DebugProps> = ({ isProcessing, setIsProcessing }) => {
  const queryClient = useQueryClient()
  const contentRef = useRef<HTMLDivElement>(null)

  const [toastOpen, setToastOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<ToastMessage>({
    title: "",
    description: "",
    variant: "neutral"
  })

  const [isTooltipVisible, setIsTooltipVisible] = useState(false)
  const [tooltipHeight, setTooltipHeight] = useState(0)

  // Fetch solution data
  const { data: newSolution, isLoading: isSolutionLoading } = useQuery<SolutionData | null>({
    queryKey: ["new_solution"],
    queryFn: async () => {
      return queryClient.getQueryData(["new_solution"]) as SolutionData | null
    },
    staleTime: 0,
    cacheTime: Infinity,
  })

  // Fetch screenshots (existing query)
  const { data: extraScreenshots = [], refetch } = useQuery({
    queryKey: ["extras"],
    queryFn: async () => {
      try {
        const existing = await window.electronAPI.getScreenshots()
        return existing
      } catch (error) {
        console.error("Error loading extra screenshots:", error)
        return []
      }
    },
    staleTime: Infinity,
    cacheTime: Infinity
  })

  const showToast = (
    title: string,
    description: string,
    variant: ToastVariant
  ) => {
    setToastMessage({ title, description, variant })
    setToastOpen(true)
  }

  const handleDeleteExtraScreenshot = async (index: number) => {
    const screenshotToDelete = extraScreenshots[index]

    try {
      const response = await window.electronAPI.deleteScreenshot(
        screenshotToDelete.path
      )

      if (response.success) {
        refetch()
      } else {
        console.error("Failed to delete extra screenshot:", response.error)
      }
    } catch (error) {
      console.error("Error deleting extra screenshot:", error)
    }
  }

  useEffect(() => {
    if (newSolution) {
      setIsProcessing(false) 
    }

    // Set up event listeners
    const cleanupFunctions = [
      window.electronAPI.onScreenshotTaken(() => refetch()),
      window.electronAPI.onResetView(() => refetch()),
      window.electronAPI.onDebugSuccess(() => {
        queryClient.invalidateQueries(["new_solution"])
      }),
      window.electronAPI.onDebugStart(() => {
        setIsProcessing(true)
      }),
      window.electronAPI.onDebugError((error: string) => {
        showToast(
          "Processing Failed",
          "There was an error debugging your code.",
          "error"
        )
        setIsProcessing(false)
        console.error("Processing error:", error)
      })
    ]

    // Set up resize observer
    const updateDimensions = () => {
      if (contentRef.current) {
        let contentHeight = contentRef.current.scrollHeight
        const contentWidth = contentRef.current.scrollWidth
        if (isTooltipVisible) {
          contentHeight += tooltipHeight
        }
        window.electronAPI.updateContentDimensions({
          width: contentWidth,
          height: contentHeight
        })
      }
    }

    const resizeObserver = new ResizeObserver(updateDimensions)
    if (contentRef.current) {
      resizeObserver.observe(contentRef.current)
    }
    updateDimensions()

    return () => {
      resizeObserver.disconnect()
      cleanupFunctions.forEach((cleanup) => cleanup())
    }
  }, [queryClient, newSolution, isTooltipVisible, tooltipHeight])

  const handleTooltipVisibilityChange = (visible: boolean, height: number) => {
    setIsTooltipVisible(visible)
    setTooltipHeight(height)
  }

  return (
    // Increased horizontal padding to ensure content is not clipped at edge
    <div ref={contentRef} className="relative space-y-2 px-2 py-2 w-fit"> 
      <Toast
        open={toastOpen}
        onOpenChange={setToastOpen}
        variant={toastMessage.variant}
        duration={3000}
      >
        <ToastTitle className="text-xs">{toastMessage.title}</ToastTitle>
        <ToastDescription className="text-xs">{toastMessage.description}</ToastDescription>
      </Toast>

      {/* Screenshot Queue - Minimalist styling */}
      <div className="bg-transparent w-fit hidden">
        <div className="pb-1">
          <div className="space-y-1 w-fit">
            <ScreenshotQueue
              screenshots={extraScreenshots}
              onDeleteScreenshot={handleDeleteExtraScreenshot}
              isLoading={isProcessing}
            />
          </div>
        </div>
      </div>

      {/* Navbar of commands with the tooltip */}
      <ExtraScreenshotsQueueHelper
        extraScreenshots={extraScreenshots}
        onTooltipVisibilityChange={handleTooltipVisibilityChange}
      />

      {/* Main Content: Completely transparent background, reduced padding/spacing */}
      <div className="w-full text-[10px] text-gray-400 bg-transparent rounded-md border border-white/5">
        <div className="rounded-md overflow-hidden">
          <div className="px-2 py-2 space-y-2">
            
            {/* 1. Suggested Code */}
            <SingleCodeDisplay
              newCode={newSolution?.new_code || null}
              isLoading={isSolutionLoading || !newSolution?.new_code}
            />

            {/* 2. AI Reasoning / Thoughts */}
            <DebugThoughts
              thoughts={newSolution?.thoughts || []}
              complexity={{ time: newSolution?.time_complexity || null, space: newSolution?.space_complexity || null }}
              isLoading={isSolutionLoading || !newSolution?.thoughts}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Debug
