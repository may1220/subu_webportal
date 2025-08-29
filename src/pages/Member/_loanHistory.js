import React, { useEffect } from "react";
import { Box } from "@mui/material";
import dayjs from "dayjs";

import { BasicTable, Dropdown, StatusChip, TYDateRangePicker } from "../../components";
import { useLoan } from "../../features";
import { formatVal } from "../../utils/string";

const columns = [
    { id: 'created_at', label: 'Contract Created Date', minWidth: 100 },
    { id: 'borrowed_credit_point', label: 'Lent Amount', minWidth: 100 },
    { id: 'payback_cash_amount', label: 'Payback Amount', minWidth: 100 },
    { id: 'payback_credit_point', label: 'Returned Credit Point', minWidth: 100 },
    { id: 'status', label: 'Status', minWidth: 100 },
    { id: 'payback_date', label: 'Payback Date', minWidth: 100 },
];

const createData = (data = []) => {
    return data.map(item => {
        return {
            ...item,
            created_at: formatVal(item.created_at, 'date'),
            borrowed_credit_point: !item?.contract_detail?.borrowed_credit_point || item?.contract_detail?.borrowed_credit_point == '0' ? '-' : formatVal(item?.contract_detail?.borrowed_credit_point, 'number'),
            payback_cash_amount: !item?.contract_detail?.payback_cash_amount || item?.contract_detail?.payback_cash_amount == '0' ? '-' : formatVal(item?.contract_detail?.payback_cash_amount, 'number'),
            payback_credit_point: !item?.contract_detail?.payback_credit_point || item?.contract_detail?.payback_credit_point == '0' ? '-' : formatVal(item?.contract_detail?.payback_credit_point, 'number'),
            payback_date: formatVal(item?.contract_detail?.payback_date, 'date'),
            status: <StatusChip type={`${item?.contract_detail?.status == 'paid' ? 'success' : item?.contract_detail?.status == 'lost' ? 'inactive' : 'warning'}`} text={item?.contract_detail?.status} />
        }
    })
}

/**
 * ### Member tab content
 * @param {String} committeeId  
 * @returns 
 */
const LoanHistoryList = (props) => {

    const { committee_id, member_id } = props;
    const [refreshFlag, setRefreshFlag] = React.useState(false);

    const {
        loans,
        currentPage,
        totalRows,
        rowsPerPage,
        isError,
        isLoading,
        errorMessage,
        statusForMember,
        startDateForMember,
        endDateForMember,

        changeCurrentPage,
        changeRowsPerPage,
        fetchLoanHistoryListOfMember,
        changeStatusForMember,
        changeStartDateForMember,
        changeEndDateForMember
    } = useLoan();

    function handleOnChange(x) {
        // 2023-04-20 format 
        if (x) {
            changeStartDateForMember(dayjs(x[0]).format('YYYY-MM-DD'))
            changeEndDateForMember(dayjs(x[1]).format('YYYY-MM-DD'))
        } else {
            changeStartDateForMember(null)
            changeEndDateForMember(null)
        }
    }

    function handleOnError() {
        setRefreshFlag(!refreshFlag);
    }

    useEffect(() => {
        fetchLoanHistoryListOfMember(committee_id, member_id);
    }, [committee_id, member_id, currentPage, rowsPerPage, totalRows, statusForMember, startDateForMember, endDateForMember, refreshFlag]);

    return (
        <Box sx={{ mt: 0 }}>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                <Box sx={{ display: 'flex', gap: '10px', width: 'fit-content', mt: 2, mb: 2 }}>
                    <Dropdown
                        sx={{ minWidth: '200px' }}
                        placeholder="Filter by status"
                        dataSource={[
                            { label: 'To Transfer', status: 'to transfer' },
                            { label: 'To Collect', status: 'to collect' },
                            { label: 'Paid', status: 'paid' },
                            { label: 'Lost', status: 'lost' }
                        ]}
                        selectedOption={(option) => changeStatusForMember(option?.status ?? '')}/>
                    <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '1px 0px' }} />
                </Box>
            </Box>

            <BasicTable
                isLoading={isLoading}
                isError={isError}
                errorMsg={errorMessage}
                onError={() => handleOnError()}
                columnsConfig={columns}
                rowData={createData(loans)}
                rowsPerPage={rowsPerPage}
                page={currentPage}
                totalRow={totalRows}
                handleChangePage={(val) => {
                    changeCurrentPage(val);
                }}
                handleChangeRowsPerPage={(val) => {
                    changeRowsPerPage(val);
                }}
                handleOnRowClick={() => { }}
            />
        </Box>
    )
}

export default LoanHistoryList;
