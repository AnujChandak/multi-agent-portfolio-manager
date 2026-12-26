'use client'

import { ExternalLink, Info } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function ConfigNotice() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  return (
    <Card className="border-blue-200 bg-blue-50/70">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2 text-base text-blue-900">
          <Info className="h-4 w-4" />
          <span>Local Backend Setup</span>
        </CardTitle>
        <CardDescription className="text-blue-800">
          The dashboard calls the FastAPI backend at <code className="font-mono text-xs">{apiUrl}</code>.
          Make sure your API keys are set in <code className="font-mono text-xs">.env</code> before running live analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            window.open(
              'https://github.com/AnujChandak/multi-agent-portfolio-manager/blob/main/README.md#setup',
              '_blank',
              'noopener,noreferrer'
            )
          }
          className="text-blue-800 border-blue-300 hover:bg-blue-100"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Setup Guide
        </Button>
      </CardContent>
    </Card>
  )
}
