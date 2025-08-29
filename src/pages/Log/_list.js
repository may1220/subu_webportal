import React from "react";
import { useLog, useUser } from "../../features";
import { BasicTable, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader } from "../../components";
import { formatVal } from "../../utils/string";

const LogList = () => {
    const { hasPermission } = useUser();
    const { userData } = useUser();
    const [refreshFlag, setRefreshFlag] = React.useState(false);
    const columns = [
        { id: 'action', label: 'Action', minWidth: 100 },
        { id: 'description', label: 'Description', minWidth: 100 },
        { id: 'acted_by', label: 'Action By', minWidth: 100 },
        { id: 'created_at', label: 'Date & Time', minWidth: 100 },
    ];
    userData.is_head_office_user && columns.push({ id: 'office', label: 'Office', minWidth: 100 })

    const createData = (logs=[]) => {
        return logs.map(log => {
            const data = {
                action: log.action,
                description: log.description,
                acted_by: log.acted_by,
                created_at: formatVal(log.created_at, 'date'),
            }
            log.office && (data.office = log.office.mm_name);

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
        fetchLogList, 
        changeCurrentPage,
        changeRowsPerPage,
        changeSearchTerm
    } = useLog();

    function handleOnError() {
        setRefreshFlag(!refreshFlag);
    }

    React.useEffect(() => {
        fetchLogList();
    }, [currentPage, rowsPerPage, refreshFlag, searchTerm]);

    return (
        hasPermission('viewActionLogsList') && 
        <SessionBox>
            <SessionBoxHeader>
                <SearchBox
                    placeholder='Search'
                    changedSearchTerm={changeSearchTerm}
                    sx={{ width: 300 }}
                />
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