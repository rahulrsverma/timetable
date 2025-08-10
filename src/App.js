import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Table,
  Row,
  Col,
  message
} from "antd";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./index.css"; // Your light/dark CSS here

const { Option } = Select;

// Time slots from 6 AM to 12 AM
const timeSlots = [];
for (let hour = 6; hour < 24; hour++) {
  const startHour = hour;
  const endHour = hour + 1;

  const formatHour = (h) => {
    const display = h % 12 === 0 ? 12 : h % 12;
    const period = h < 12 || h === 24 ? "AM" : "PM";
    return `${display}:00 ${period}`;
  };

  timeSlots.push(`${formatHour(startHour)} - ${formatHour(endHour)}`);
}

// Preset activities
const presetActivities = [
  "Refreshment",
  "Work",
  "Code",
  "Deployment",
  "Learning new"
];

const DailyTimetable = () => {
  const [form] = Form.useForm();
  const [entries, setEntries] = useState([]);
  const [newLearning, setNewLearning] = useState("");
  const [theme, setTheme] = useState("light");

  // Apply theme class to body
  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const addEntry = () => {
    const values = form.getFieldsValue();
    if (!values.date || !values.timeSlot || !values.activity) {
      message.warning("Please fill Date, Time Slot, and Activity");
      return;
    }

    const newEntry = {
      key: entries.length + 1,
      date: values.date.format("YYYY-MM-DD"),
      timeSlot: values.timeSlot,
      activity: values.activity
    };

    setEntries([...entries, newEntry]);
    form.setFieldsValue({ timeSlot: null, activity: null });
  };

  const exportExcel = () => {
    const sheet = [
      ["Date", "Time Slot", "Activity", "New Things Learned"],
      ...entries.map((e) => [
        e.date,
        e.timeSlot,
        e.activity,
        newLearning || ""
      ])
    ];
    const worksheet = XLSX.utils.aoa_to_sheet(sheet);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daily Timetable");
    XLSX.writeFile(workbook, "Daily_Timetable.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Daily Timetable", 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [["Date", "Time Slot", "Activity", "New Things Learned"]],
      body: entries.map((e) => [
        e.date,
        e.timeSlot,
        e.activity,
        newLearning || ""
      ])
    });

    let finalY = doc.lastAutoTable.finalY || 30;
    doc.setFontSize(12);
    doc.text("📚 New Things Learned Today:", 14, finalY + 10);
    doc.setFontSize(11);
    doc.text(newLearning || "No notes added.", 14, finalY + 20, {
      maxWidth: 180
    });

    doc.save("Daily_Timetable.pdf");
  };

  const columns = [
    { title: "Date", dataIndex: "date" },
    { title: "Time Slot", dataIndex: "timeSlot" },
    { title: "Activity", dataIndex: "activity" }
  ];

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <h1>🗓 Daily Timetable</h1>
        <Button onClick={toggleTheme}>
          Switch to {theme === "light" ? "Dark" : "Light"} Mode
        </Button>
      </div>

      <Form form={form} layout="vertical" style={{ maxWidth: 900, margin: "auto" }}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Date" name="date" rules={[{ required: true }]}>
			
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Time Slot" name="timeSlot" rules={[{ required: true }]}>
              <Select placeholder="Select Time Slot">
                {timeSlots.map((t, i) => (
                  <Option key={i} value={t}>
                    {t}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Activity" name="activity" rules={[{ required: true }]}>
              <Select
                placeholder="Select or type activity"
                showSearch
                optionFilterProp="children"
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    <div style={{ padding: "8px", borderTop: "1px solid #ddd" }}>
                      <Input
                        placeholder="Custom activity"
                        onPressEnter={(e) => {
                          const value = e.target.value.trim();
                          if (value) {
                            presetActivities.push(value);
                            form.setFieldsValue({ activity: value });
                          }
                        }}
                      />
                    </div>
                  </>
                )}
              >
                {presetActivities.map((a, i) => (
                  <Option key={i} value={a}>
                    {a}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={6}>
            <Button type="dashed" onClick={addEntry} style={{ marginTop: 32 }} block>
              ➕ Add Entry
            </Button>
          </Col>
          <Col span={6}>
            <Button onClick={exportExcel} style={{ marginTop: 32, background: "#1890ff", color: "#fff" }} block>
              📊 Export Excel
            </Button>
          </Col>
          <Col span={6}>
            <Button onClick={exportPDF} style={{ marginTop: 32, background: "#1890ff", color: "#fff" }} block>
              📄 Export PDF
            </Button>
          </Col>
        </Row>

        <Table columns={columns} dataSource={entries} pagination={{ pageSize: 5 }} style={{ marginTop: 30 }} />

        <Form.Item label="📚 New Things Learned Today">
          <Input.TextArea
            rows={4}
            placeholder="Write down what you learned today..."
            value={newLearning}
            onChange={(e) => setNewLearning(e.target.value)}
          />
        </Form.Item>
      </Form>
    </div>
  );
};

export default DailyTimetable;
