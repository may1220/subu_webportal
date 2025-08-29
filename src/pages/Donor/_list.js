import React from "react";
import { useDonor, useUser } from "../../features";
import { SessionBox, SessionBoxContent, SessionBoxHeader, BasicTable, SearchBox, LoadingButton } from "../../components";
import { Box } from '@mui/system';
import { useNavigate } from 'react-router-dom';
import CreateDonorDialog from "./_create";
import { formatVal } from "../../utils/string";

const columns = [
    { id: 'name', label: 'Name', minWidth: 100 },
    { id: 'code', label: 'Code', minWidth: 100 },
    { id: 'fund_contract_amount', label: 'Fund Contract Amount', minWidth:100 },
    { id: 'address', label: 'Address', minWidth: 100 },
    { id: 'created_by', label: 'Created By', minWidth: 100 },
    { id: 'created_at', label: 'Created At', minWidth: 100 },
];

const DonorListView = () => {
    const navigate = useNavigate();
    const { hasPermission } = useUser();
    const [isCreateOpen, setIsCreateOpen] = React.useState(false);
    const {
        donors,
        searchTerm,
        currentPage,
        rowsPerPage,
        totalRows,
        isError,
        isLoading,
        errorMessage,
        apiAction,

        fetchDonorList,
        changeCurrentPage,
        changeRowsPerPage,
        changeSearchTerm
    } = useDonor();

    const createData = (donors=[]) => {
        return donors.map(donor => {
            return { 
                ...donor, 
                created_at: formatVal(donor.created_at, 'date'),
                fund_contract_amount: formatVal(donor.fund_contract_amount, 'number')
            }
        })
    }

    const handleOnRowClick = (data) => {
        if(!hasPermission('DonorDetailView')) return;
            
        navigate(data._id, { state: { name: data.name } })
    }

    React.useEffect(() => {
        fetchDonorList();
    }, [currentPage, rowsPerPage, searchTerm]);

    return (
        hasPermission('viewDonorList') && 
        <SessionBox>
            <CreateDonorDialog isOpen={isCreateOpen} handleClose={() => setIsCreateOpen(false)}/>

            <SessionBoxHeader>
                <Box sx={{ width: "100%", display: "flex", alignItems: 'center', justifyContent: 'space-between' }}>
                    <SearchBox
                        placeholder='Search by name'
                        changedSearchTerm={changeSearchTerm}
                        sx={{ width: 300 }} 
                    />
                    <LoadingButton
                        isLoading={apiAction.isLoading}
                        label="Create"
                        onClick={() => setIsCreateOpen(true)}
                        loadingIconSize={20}
                        action="createDonor"
                    />
                </Box>
            </SessionBoxHeader>

            <SessionBoxContent>
                <BasicTable
                    isError={isError}
                    isLoading={isLoading}
                    errorMsg={errorMessage}
                    onError={() => {}}
                    columnsConfig={columns}
                    rowData={createData(donors)}
                    rowsPerPage={rowsPerPage}
                    page={currentPage}
                    totalRow={totalRows}
                    handleChangePage={changeCurrentPage}
                    handleChangeRowsPerPage={changeRowsPerPage}
                    handleOnRowClick={handleOnRowClick} />
            </SessionBoxContent>

        </SessionBox>
    )
}

export default DonorListView;