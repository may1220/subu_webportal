import React from "react";
import { useAnalyticsLog, useUser } from "../../features";
import { Box } from '@mui/system';
import { BasicTable, Dropdown, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, TYDateRangePicker } from "../../components";
import { formatVal } from "../../utils/string";
import userTypes from "../../configs/_user_type";
import dayjs from "dayjs";
import SyncIcon from '@mui/icons-material/Sync';
import { IconButton, Tooltip } from '@mui/material';

const LogList = () => {
    const { hasPermission } = useUser();
    const [refreshFlag, setRefreshFlag] = React.useState(false);
    const columns = [
        { id: 'type', label: 'Type', minWidth: 100 },
        { id: 'username', label: 'UserName', minWidth: 100 },
        { id: 'path', label: 'Path', minWidth: 100 },
        { id: 'time', label: 'Time', minWidth: 100 },
    ];
    
    const createData = (logs=[]) => {
        return logs.map(log => {
            let usertype = "visitor";
            if(log.committee_id) usertype = userTypes.Committee;
            if(log.member_id) usertype = userTypes.Member;
            if(log.shop_id) usertype = userTypes.Shop;
            if(log.portal_user_id) usertype = userTypes.PortalUser;
            
            
            const data = {
                type: usertype,
                username: log.username,
                path: log.activity_log.end_point,
                time: formatVal(log.activity_log.accessed_at, 'date'),
            }

            return data;
        });
    }

    const { 
        logs,
        currentPage,
        rowsPerPage,
        totalRows,
        isLoading,
        isError,
        errorMessage,
        searchTerm,
        userType,
        start_date,
        end_date,

        fetchLogList, 
        changeCurrentPage,
        changeRowsPerPage,
        changeSearchTerm,
        changeUserType,
        changeStartDate,
        changeEndDate
    } = useAnalyticsLog();

    function handleOnChange(x) {
        // 2023-04-20 format 
        if (x) {
                changeStartDate(dayjs(x[0]).format('YYYY-MM-DD'))
                changeEndDate(dayjs(x[1]).format('YYYY-MM-DD'))
        } else {
                changeStartDate(null)
                changeEndDate(null)
        }
    }

    const handleUserTypeSelected = (user_type) => {
        //const office = officeMeta.filter(val => val.label == office_name)[0] ?? null;
        changeUserType(user_type);
    }

    function handleOnError() {
        setRefreshFlag(!refreshFlag);
    }

    React.useEffect(() => {
        fetchLogList();
    }, [currentPage, rowsPerPage, refreshFlag, searchTerm, userType, start_date, end_date]);

    const refresh = () => {
        fetchLogList();
    }

    return (
        hasPermission('viewAnalyticsLogs') && 
        <SessionBox>
            <SessionBoxHeader>
                <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                    <TYDateRangePicker
                        editable={false}
                        placeholder="Select Date Range"
                        onChange={handleOnChange}
                        style={{ margin: '12px 0px' }}
                    />
                    <Dropdown
                        dataSource={Object.values(userTypes).map(usertype => usertype)}
                        placeholder="Filter By Member Type"
                        selectedOption={handleUserTypeSelected}
                        sx={{ minWidth: '250px' }}
                    />
                    <SearchBox
                        placeholder='Search'
                        changedSearchTerm={changeSearchTerm}
                        sx={{ width: 300 }}
                    />
                </Box>
                <Tooltip title={'Refresh'}>
                    <IconButton onClick={refresh}><SyncIcon /></IconButton>
                </Tooltip>
            </SessionBoxHeader>
            <SessionBoxContent>
                <BasicTable
                    isError={isError}
                    isLoading={isLoading}
                    errorMsg={errorMessage}
                    columnsConfig={columns}
                    onError={() => handleOnError()}
                    rowData={createData(logs)}
                    rowsPerPage={rowsPerPage}
                    page={currentPage}
                    totalRow={totalRows}
                    handleChangePage={changeCurrentPage}
                    handleChangeRowsPerPage={changeRowsPerPage}
                    handleOnRowClick={() => { }} 
                />
            </SessionBoxContent>
        </SessionBox>
    )
}

export default LogList;