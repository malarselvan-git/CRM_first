import { useState, useRef, useEffect } from "react"
import {
  Box,
  Sheet,
  Typography,
  IconButton,
  Input,
} from "@mui/joy"
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

export default function JoyDatePicker({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(value ? new Date(value) : new Date())
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const year = current.getFullYear()
  const month = current.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const totalDays = new Date(year, month + 1, 0).getDate()

  const prevMonth = () => setCurrent(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrent(new Date(year, month + 1, 1))

  const selectDate = (day) => {
    const d = new Date(year, month, day)
    const formatted = d.toISOString().split("T")[0]
    onChange(formatted)
    setOpen(false)
  }

  return (
    <Box ref={ref} sx={{ position: "relative", width: "100%" }}>
      {label && (
        <Typography level="body-xs" mb={0.5}>
          {label}
        </Typography>
      )}

      <Input
        value={value || ""}
        placeholder="Select date"
        readOnly
        endDecorator={
          <IconButton
            size="sm"
            variant="plain"
            onClick={() => setOpen(!open)}
          >
            <CalendarIcon size={16} />
          </IconButton>
        }
        onClick={() => setOpen(!open)}
      />

      {open && (
        <Sheet
          variant="outlined"
          sx={{
            position: "absolute",
            zIndex: 50,
            mt: 1,
            p: 1.5,
            borderRadius: "md",
            boxShadow: "lg",
            width: 260,
            bgcolor: "background.body",
          }}
        >
          {/* Header */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            mb={1}
          >
            <IconButton size="sm" onClick={prevMonth}>
              <ChevronLeft size={16} />
            </IconButton>

            <Typography level="title-sm">
              {current.toLocaleString("default", { month: "long" })} {year}
            </Typography>

            <IconButton size="sm" onClick={nextMonth}>
              <ChevronRight size={16} />
            </IconButton>
          </Box>

          {/* Days */}
          <Box
            display="grid"
            gridTemplateColumns="repeat(7, 1fr)"
            textAlign="center"
            fontSize={12}
            color="neutral.500"
          >
            {days.map((d) => (
              <Box key={d}>{d}</Box>
            ))}
          </Box>

          {/* Dates */}
          <Box
            display="grid"
            gridTemplateColumns="repeat(7, 1fr)"
            gap={0.5}
            mt={0.5}
          >
            {Array(firstDay)
              .fill(null)
              .map((_, i) => (
                <Box key={i} />
              ))}

            {Array.from({ length: totalDays }).map((_, i) => (
              <IconButton
                key={i}
                size="sm"
                variant="plain"
                onClick={() => selectDate(i + 1)}
                sx={{
                  borderRadius: "md",
                  "&:hover": {
                    bgcolor: "primary.softBg",
                  },
                }}
              >
                {i + 1}
              </IconButton>
            ))}
          </Box>
        </Sheet>
      )}
    </Box>
  )
}