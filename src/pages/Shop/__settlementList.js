import React from "react";
import { useSettlement } from "../../features";
import { BasicTable, StatusChip, StyledIconButton } from "../../components";
import EditIcon from '@mui/icons-material/Edit';
import CreateSettlementDialog from "./__createSettlement";
import { useLocation, useNavigate } from "react-router-dom";
import { formatVal } from "../../utils/string";

const columns = [
    { id: 'id', label: 'ID', minWidth: 100 },
    { id: 'date', label: 'Date', minWidth: 100 },
    { id: 'amount', label: 'Settled Amount', minWidth: 100 },
    { id: 'commission_amount', label: 'Purchase Discount Amount', minWidth: 100 },
    { id: 'status', label: 'Status', minWidth: 100 },
    { id: 'created_by', label: 'Created By', minWidth: 100 },
    { id: 'action', label: 'Action', minWidth: 100 },
];



const SettlementList = (props) => {
    const navigate = useNavigate();
    const location = useLocation();
    const hash = location.hash;
    const [refreshFlag, setRefreshFlag] = React.useState(false);
    const [dialogProps, setDialogProps] = React.useState({ shop: {}, isOpen: false, mode: 'view' });
    const {
        settlements,
        fetchSettlementListByShopId,
        changeCurrentPage,
        changeRowsPerPage,
        isLoading,
        isError,
        errorMessage,
        rowsPerPage,
        currentPage,
        totalRows
    } = useSettlement();

    const filterSettlements = settlements?.filter(settle => settle.status !== 'draft');

    const handleEditOpen = (settlement) => {
        setDialogProps({ shop: props.shop, isOpen: true, mode: 'edit', settlement: settlement })
    }

    function handleOnRowClick(data) {
        navigate('settlements/' + data._id, { state: { name: data.settlement_id, hash: hash } })
    }

    const createData = (settlements = []) => {
        return settlements.map(settlement => ({
            ...settlement,
            id: settlement.settlement_id,
            date: settlement?.created_at ? formatVal(settlement?.created_at, 'date') : "-",
            amount: settlement.settled_amount,
            commission_amount: settlement.commission_amount,
            status: <StatusChip type={settlement.status == 'draft' ? 'warning' : 'success'} text={settlement.status} />,
            created_by: settlement.created_by,
            action: settlement.status == 'draft' &&
                <StyledIconButton onClick={(e) => { e.stopPropagation(); }} label="Edit" actionName="editSettlementUnderShop">
                    <EditIcon sx={{ paddig: '10px' }} onClick={() => handleEditOpen(settlement)} />
                </StyledIconButton>
        }));
    }

    function handleOnError() {
        setRefreshFlag(!refreshFlag);
    }

    React.useEffect(() => {
        if (props.shop._id) {
            fetchSettlementListByShopId(props.shop._id);
        }
    }, [currentPage, rowsPerPage, props.shop, refreshFlag]);

    return (
        <>
            {
                dialogProps.isOpen && 
                <CreateSettlementDialog
                    dialogProps={dialogProps}
                    handleClose={() => setDialogProps({
                        shop: {}, isOpen: false, mode: 'view'
                    })}
                    onCreateSuccess={() => {setRefreshFlag(!refreshFlag)}}
                />
            }
            <BasicTable
                isError={isError}
                isLoading={isLoading}
                errorMsg={errorMessage}
                onError={() => handleOnError()}
                columnsConfig={columns}
                rowData={createData(filterSettlements)}
                rowsPerPage={rowsPerPage}
                page={currentPage}
                totalRow={totalRows}
                handleChangePage={changeCurrentPage}
                handleChangeRowsPerPage={changeRowsPerPage}
                handleOnRowClick={handleOnRowClick}
            />
        </>

    )
}

export default SettlementList;