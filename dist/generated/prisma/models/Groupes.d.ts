import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type GroupesModel = runtime.Types.Result.DefaultSelection<Prisma.$GroupesPayload>;
export type AggregateGroupes = {
    _count: GroupesCountAggregateOutputType | null;
    _min: GroupesMinAggregateOutputType | null;
    _max: GroupesMaxAggregateOutputType | null;
};
export type GroupesMinAggregateOutputType = {
    PK_UUID: string | null;
    Nom: string | null;
};
export type GroupesMaxAggregateOutputType = {
    PK_UUID: string | null;
    Nom: string | null;
};
export type GroupesCountAggregateOutputType = {
    PK_UUID: number;
    Nom: number;
    _all: number;
};
export type GroupesMinAggregateInputType = {
    PK_UUID?: true;
    Nom?: true;
};
export type GroupesMaxAggregateInputType = {
    PK_UUID?: true;
    Nom?: true;
};
export type GroupesCountAggregateInputType = {
    PK_UUID?: true;
    Nom?: true;
    _all?: true;
};
export type GroupesAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.GroupesWhereInput;
    orderBy?: Prisma.GroupesOrderByWithRelationInput | Prisma.GroupesOrderByWithRelationInput[];
    cursor?: Prisma.GroupesWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | GroupesCountAggregateInputType;
    _min?: GroupesMinAggregateInputType;
    _max?: GroupesMaxAggregateInputType;
};
export type GetGroupesAggregateType<T extends GroupesAggregateArgs> = {
    [P in keyof T & keyof AggregateGroupes]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateGroupes[P]> : Prisma.GetScalarType<T[P], AggregateGroupes[P]>;
};
export type GroupesGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.GroupesWhereInput;
    orderBy?: Prisma.GroupesOrderByWithAggregationInput | Prisma.GroupesOrderByWithAggregationInput[];
    by: Prisma.GroupesScalarFieldEnum[] | Prisma.GroupesScalarFieldEnum;
    having?: Prisma.GroupesScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: GroupesCountAggregateInputType | true;
    _min?: GroupesMinAggregateInputType;
    _max?: GroupesMaxAggregateInputType;
};
export type GroupesGroupByOutputType = {
    PK_UUID: string;
    Nom: string;
    _count: GroupesCountAggregateOutputType | null;
    _min: GroupesMinAggregateOutputType | null;
    _max: GroupesMaxAggregateOutputType | null;
};
export type GetGroupesGroupByPayload<T extends GroupesGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<GroupesGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof GroupesGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], GroupesGroupByOutputType[P]> : Prisma.GetScalarType<T[P], GroupesGroupByOutputType[P]>;
}>>;
export type GroupesWhereInput = {
    AND?: Prisma.GroupesWhereInput | Prisma.GroupesWhereInput[];
    OR?: Prisma.GroupesWhereInput[];
    NOT?: Prisma.GroupesWhereInput | Prisma.GroupesWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Groupes"> | string;
    Nom?: Prisma.StringFilter<"Groupes"> | string;
    allGroupes?: Prisma.AssociationsListRelationFilter;
};
export type GroupesOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    allGroupes?: Prisma.AssociationsOrderByRelationAggregateInput;
};
export type GroupesWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.GroupesWhereInput | Prisma.GroupesWhereInput[];
    OR?: Prisma.GroupesWhereInput[];
    NOT?: Prisma.GroupesWhereInput | Prisma.GroupesWhereInput[];
    Nom?: Prisma.StringFilter<"Groupes"> | string;
    allGroupes?: Prisma.AssociationsListRelationFilter;
}, "PK_UUID">;
export type GroupesOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    _count?: Prisma.GroupesCountOrderByAggregateInput;
    _max?: Prisma.GroupesMaxOrderByAggregateInput;
    _min?: Prisma.GroupesMinOrderByAggregateInput;
};
export type GroupesScalarWhereWithAggregatesInput = {
    AND?: Prisma.GroupesScalarWhereWithAggregatesInput | Prisma.GroupesScalarWhereWithAggregatesInput[];
    OR?: Prisma.GroupesScalarWhereWithAggregatesInput[];
    NOT?: Prisma.GroupesScalarWhereWithAggregatesInput | Prisma.GroupesScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Groupes"> | string;
    Nom?: Prisma.StringWithAggregatesFilter<"Groupes"> | string;
};
export type GroupesCreateInput = {
    PK_UUID: string;
    Nom?: string;
    allGroupes?: Prisma.AssociationsCreateNestedManyWithoutOneAssociationInput;
};
export type GroupesUncheckedCreateInput = {
    PK_UUID: string;
    Nom?: string;
    allGroupes?: Prisma.AssociationsUncheckedCreateNestedManyWithoutOneAssociationInput;
};
export type GroupesUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    allGroupes?: Prisma.AssociationsUpdateManyWithoutOneAssociationNestedInput;
};
export type GroupesUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    allGroupes?: Prisma.AssociationsUncheckedUpdateManyWithoutOneAssociationNestedInput;
};
export type GroupesCreateManyInput = {
    PK_UUID: string;
    Nom?: string;
};
export type GroupesUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type GroupesUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type GroupesCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
};
export type GroupesMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
};
export type GroupesMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
};
export type GroupesNullableScalarRelationFilter = {
    is?: Prisma.GroupesWhereInput | null;
    isNot?: Prisma.GroupesWhereInput | null;
};
export type GroupesCreateNestedOneWithoutAllGroupesInput = {
    create?: Prisma.XOR<Prisma.GroupesCreateWithoutAllGroupesInput, Prisma.GroupesUncheckedCreateWithoutAllGroupesInput>;
    connectOrCreate?: Prisma.GroupesCreateOrConnectWithoutAllGroupesInput;
    connect?: Prisma.GroupesWhereUniqueInput;
};
export type GroupesUpdateOneWithoutAllGroupesNestedInput = {
    create?: Prisma.XOR<Prisma.GroupesCreateWithoutAllGroupesInput, Prisma.GroupesUncheckedCreateWithoutAllGroupesInput>;
    connectOrCreate?: Prisma.GroupesCreateOrConnectWithoutAllGroupesInput;
    upsert?: Prisma.GroupesUpsertWithoutAllGroupesInput;
    disconnect?: Prisma.GroupesWhereInput | boolean;
    delete?: Prisma.GroupesWhereInput | boolean;
    connect?: Prisma.GroupesWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.GroupesUpdateToOneWithWhereWithoutAllGroupesInput, Prisma.GroupesUpdateWithoutAllGroupesInput>, Prisma.GroupesUncheckedUpdateWithoutAllGroupesInput>;
};
export type GroupesCreateWithoutAllGroupesInput = {
    PK_UUID: string;
    Nom?: string;
};
export type GroupesUncheckedCreateWithoutAllGroupesInput = {
    PK_UUID: string;
    Nom?: string;
};
export type GroupesCreateOrConnectWithoutAllGroupesInput = {
    where: Prisma.GroupesWhereUniqueInput;
    create: Prisma.XOR<Prisma.GroupesCreateWithoutAllGroupesInput, Prisma.GroupesUncheckedCreateWithoutAllGroupesInput>;
};
export type GroupesUpsertWithoutAllGroupesInput = {
    update: Prisma.XOR<Prisma.GroupesUpdateWithoutAllGroupesInput, Prisma.GroupesUncheckedUpdateWithoutAllGroupesInput>;
    create: Prisma.XOR<Prisma.GroupesCreateWithoutAllGroupesInput, Prisma.GroupesUncheckedCreateWithoutAllGroupesInput>;
    where?: Prisma.GroupesWhereInput;
};
export type GroupesUpdateToOneWithWhereWithoutAllGroupesInput = {
    where?: Prisma.GroupesWhereInput;
    data: Prisma.XOR<Prisma.GroupesUpdateWithoutAllGroupesInput, Prisma.GroupesUncheckedUpdateWithoutAllGroupesInput>;
};
export type GroupesUpdateWithoutAllGroupesInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type GroupesUncheckedUpdateWithoutAllGroupesInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type GroupesCountOutputType = {
    allGroupes: number;
};
export type GroupesCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allGroupes?: boolean | GroupesCountOutputTypeCountAllGroupesArgs;
};
export type GroupesCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesCountOutputTypeSelect<ExtArgs> | null;
};
export type GroupesCountOutputTypeCountAllGroupesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AssociationsWhereInput;
};
export type GroupesSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nom?: boolean;
    allGroupes?: boolean | Prisma.Groupes$allGroupesArgs<ExtArgs>;
    _count?: boolean | Prisma.GroupesCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["groupes"]>;
export type GroupesSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nom?: boolean;
}, ExtArgs["result"]["groupes"]>;
export type GroupesSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nom?: boolean;
}, ExtArgs["result"]["groupes"]>;
export type GroupesSelectScalar = {
    PK_UUID?: boolean;
    Nom?: boolean;
};
export type GroupesOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "Nom", ExtArgs["result"]["groupes"]>;
export type GroupesInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allGroupes?: boolean | Prisma.Groupes$allGroupesArgs<ExtArgs>;
    _count?: boolean | Prisma.GroupesCountOutputTypeDefaultArgs<ExtArgs>;
};
export type GroupesIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type GroupesIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $GroupesPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Groupes";
    objects: {
        allGroupes: Prisma.$AssociationsPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        Nom: string;
    }, ExtArgs["result"]["groupes"]>;
    composites: {};
};
export type GroupesGetPayload<S extends boolean | null | undefined | GroupesDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$GroupesPayload, S>;
export type GroupesCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<GroupesFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: GroupesCountAggregateInputType | true;
};
export interface GroupesDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Groupes'];
        meta: {
            name: 'Groupes';
        };
    };
    findUnique<T extends GroupesFindUniqueArgs>(args: Prisma.SelectSubset<T, GroupesFindUniqueArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends GroupesFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, GroupesFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends GroupesFindFirstArgs>(args?: Prisma.SelectSubset<T, GroupesFindFirstArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends GroupesFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, GroupesFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends GroupesFindManyArgs>(args?: Prisma.SelectSubset<T, GroupesFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends GroupesCreateArgs>(args: Prisma.SelectSubset<T, GroupesCreateArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends GroupesCreateManyArgs>(args?: Prisma.SelectSubset<T, GroupesCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends GroupesCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, GroupesCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends GroupesDeleteArgs>(args: Prisma.SelectSubset<T, GroupesDeleteArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends GroupesUpdateArgs>(args: Prisma.SelectSubset<T, GroupesUpdateArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends GroupesDeleteManyArgs>(args?: Prisma.SelectSubset<T, GroupesDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends GroupesUpdateManyArgs>(args: Prisma.SelectSubset<T, GroupesUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends GroupesUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, GroupesUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends GroupesUpsertArgs>(args: Prisma.SelectSubset<T, GroupesUpsertArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends GroupesCountArgs>(args?: Prisma.Subset<T, GroupesCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], GroupesCountAggregateOutputType> : number>;
    aggregate<T extends GroupesAggregateArgs>(args: Prisma.Subset<T, GroupesAggregateArgs>): Prisma.PrismaPromise<GetGroupesAggregateType<T>>;
    groupBy<T extends GroupesGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: GroupesGroupByArgs['orderBy'];
    } : {
        orderBy?: GroupesGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, GroupesGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetGroupesGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: GroupesFieldRefs;
}
export interface Prisma__GroupesClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    allGroupes<T extends Prisma.Groupes$allGroupesArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Groupes$allGroupesArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface GroupesFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Groupes", 'String'>;
    readonly Nom: Prisma.FieldRef<"Groupes", 'String'>;
}
export type GroupesFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where: Prisma.GroupesWhereUniqueInput;
};
export type GroupesFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where: Prisma.GroupesWhereUniqueInput;
};
export type GroupesFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where?: Prisma.GroupesWhereInput;
    orderBy?: Prisma.GroupesOrderByWithRelationInput | Prisma.GroupesOrderByWithRelationInput[];
    cursor?: Prisma.GroupesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.GroupesScalarFieldEnum | Prisma.GroupesScalarFieldEnum[];
};
export type GroupesFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where?: Prisma.GroupesWhereInput;
    orderBy?: Prisma.GroupesOrderByWithRelationInput | Prisma.GroupesOrderByWithRelationInput[];
    cursor?: Prisma.GroupesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.GroupesScalarFieldEnum | Prisma.GroupesScalarFieldEnum[];
};
export type GroupesFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where?: Prisma.GroupesWhereInput;
    orderBy?: Prisma.GroupesOrderByWithRelationInput | Prisma.GroupesOrderByWithRelationInput[];
    cursor?: Prisma.GroupesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.GroupesScalarFieldEnum | Prisma.GroupesScalarFieldEnum[];
};
export type GroupesCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.GroupesCreateInput, Prisma.GroupesUncheckedCreateInput>;
};
export type GroupesCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.GroupesCreateManyInput | Prisma.GroupesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type GroupesCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    data: Prisma.GroupesCreateManyInput | Prisma.GroupesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type GroupesUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.GroupesUpdateInput, Prisma.GroupesUncheckedUpdateInput>;
    where: Prisma.GroupesWhereUniqueInput;
};
export type GroupesUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.GroupesUpdateManyMutationInput, Prisma.GroupesUncheckedUpdateManyInput>;
    where?: Prisma.GroupesWhereInput;
    limit?: number;
};
export type GroupesUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.GroupesUpdateManyMutationInput, Prisma.GroupesUncheckedUpdateManyInput>;
    where?: Prisma.GroupesWhereInput;
    limit?: number;
};
export type GroupesUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where: Prisma.GroupesWhereUniqueInput;
    create: Prisma.XOR<Prisma.GroupesCreateInput, Prisma.GroupesUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.GroupesUpdateInput, Prisma.GroupesUncheckedUpdateInput>;
};
export type GroupesDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where: Prisma.GroupesWhereUniqueInput;
};
export type GroupesDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.GroupesWhereInput;
    limit?: number;
};
export type Groupes$allGroupesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where?: Prisma.AssociationsWhereInput;
    orderBy?: Prisma.AssociationsOrderByWithRelationInput | Prisma.AssociationsOrderByWithRelationInput[];
    cursor?: Prisma.AssociationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AssociationsScalarFieldEnum | Prisma.AssociationsScalarFieldEnum[];
};
export type GroupesDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
};
