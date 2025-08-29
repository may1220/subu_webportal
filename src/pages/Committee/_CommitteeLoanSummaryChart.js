import React from "react";
import { Box, Dialog, DialogContent, Typography, useTheme } from "@mui/material";
import { BarChart, StyledDialogHeader, StyledIconButton } from "../../components";
import { Close } from "@mui/icons-material";
import { formatVal } from "../../utils/string";

const SmallCaptionDisplay = (props) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'row', my: 4, ...props.style }}>
            <Typography variant="caption">{props.label ? props.label : '#unknown'}</Typography>
            <Typography sx={{ fontWeight: 400, mx: 4 }} variant="caption">{props.value ? props.value : '#unknown'}</Typography>
        </Box>
    )
}

const CommitteeLoanLoanSummaryChart = (props) => {
    const theme = useTheme();
    const funded_amount = props.data.funded_amount;
    const loan_summary = props.data.loan_summary ?? [];

    const labels = loan_summary.map(item => item.closed_date ? formatVal(item.closed_date, 'date') : '');
    const startSet = loan_summary.map(item => item.loaned_amount ? item.loaned_amount : 0);
    const endSet = loan_summary.map(item => item.current_amount ? item.current_amount : 0);

    const barStyle = {
        // barThickness: 30,
        maxBarThickness: 40,
        barPercentage: 0.5,
        borderWidth: 1,
    }

    const options = {
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Closed Loan Contract Date',
                },
            },
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Closed Loan Contract Amount (MMK)',
                },
            },
        }
    }


    const chartData = {
        labels,
        datasets: [
            {
                label: 'Loan Contract Amount',
                data: startSet,
                backgroundColor: theme.palette.primary.main,
                ...barStyle,
            },
            {
                label: 'Closed Loan Contract Amount',
                data: endSet,
                backgroundColor: theme.palette.secondary.main,
                ...barStyle,
            }
        ]
    }

    return (
        <Dialog open={props.isOpen} fullWidth maxWidth="sm" >
            <StyledDialogHeader title={"Committee Loan Summary"}>
                <StyledIconButton label="Close" onClick={props.handleClose}>
                    <Close />
                </StyledIconButton>
            </StyledDialogHeader>
            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', maxWidth: '100%' }}>
                    <SmallCaptionDisplay label={'Total funded amount:'} value={funded_amount} style={{alignSelf: 'flex-start'}} />
                    {/* <Box> */}
                        <BarChart data={chartData} option={options} />
                    {/* </Box> */}
                </Box>
            </DialogContent>
        </Dialog>
    )
}

export default CommitteeLoanLoanSummaryChart;